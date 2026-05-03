import { Router, type IRouter } from "express";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import {
  db,
  exercisePerformance,
  feedbackEvents,
  sessionExercises,
  sessions,
} from "@workspace/db";
import { findSubstitute, findSubstitutes, getExercise, parseRepsTarget } from "@workspace/coach-engine";
import { requireAuth } from "../middlewares/auth";
import { loadProfile, loadUserContext } from "../lib/userContext";

const router: IRouter = Router();
router.use(requireAuth);

const swapSkipReasonSchema = z.enum(["hurts", "no_equipment", "too_easy", "boring", "other"]);

const completeSchema = z.object({
  totalRounds: z.number().int().min(0).max(50),
  totalReps: z.number().int().min(0).max(10000),
  durationSeconds: z.number().int().min(0).max(86400),
  rpe: z.number().int().min(1).max(10).optional(),
  feedback: z.enum(["too_hard", "just_right", "too_easy"]).optional(),
  results: z.array(z.object({
    exerciseId: z.string().min(1).max(80),
    roundNumber: z.number().int().min(1).max(50).optional(),
    completedReps: z.number().int().min(0).max(2000),
    loadKg: z.number().min(0).max(500).optional(),
    skipped: z.boolean().optional(),
    substitutedFor: z.string().min(1).max(80).optional(),
    reason: swapSkipReasonSchema.optional(),
  })).max(200),
});

function sessionToResponse(s: typeof sessions.$inferSelect) {
  return {
    id: s.id,
    focus: s.focus,
    status: s.status,
    plannedAt: s.plannedAt.toISOString(),
    completedAt: s.completedAt ? s.completedAt.toISOString() : null,
    totalRounds: s.totalRounds ?? undefined,
    totalReps: s.totalReps ?? undefined,
    durationSeconds: s.durationSeconds ?? undefined,
    feedback: s.feedback ?? undefined,
  };
}

async function loadOwnedSession(userId: string, id: string) {
  const rows = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.id, id), eq(sessions.userId, userId)))
    .limit(1);
  return rows[0];
}

const recentQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(30),
});

router.get("/sessions/recent", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { limit } = recentQuerySchema.parse(req.query);
    const rows = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.userId, userId), eq(sessions.status, "completed")))
      .orderBy(sql`${sessions.completedAt} DESC NULLS LAST`)
      .limit(limit);
    res.json({
      sessions: rows.map((s) => ({
        id: s.id,
        date: (s.completedAt ?? s.plannedAt).getTime(),
        focus: s.focus,
        goal: s.focus,
        completed: s.status === "completed",
        durationSeconds: s.durationSeconds ?? 0,
        totalRounds: s.totalRounds ?? 0,
        totalReps: s.totalReps ?? 0,
        feedback: s.feedback ?? undefined,
        workoutSetId: s.workoutSetId ?? null,
        workoutSetName: s.workoutSetName ?? null,
      })),
    });
  } catch (err) { next(err); }
});

router.post("/sessions/:id/complete", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id;
    const input = completeSchema.parse(req.body);
    const session = await loadOwnedSession(userId, id);
    if (!session) { res.status(404).json({ error: "no_session" }); return; }

    const [updated] = await db
      .update(sessions)
      .set({
        status: "completed",
        totalRounds: input.totalRounds,
        totalReps: input.totalReps,
        durationSeconds: input.durationSeconds,
        rpe: input.rpe ?? null,
        feedback: input.feedback ?? null,
        completedAt: new Date(),
      })
      .where(eq(sessions.id, id))
      .returning();

    // Update per-exercise performance.
    for (const r of input.results) {
      await db
        .insert(exercisePerformance)
        .values({
          userId,
          exerciseId: r.exerciseId,
          bestReps: r.completedReps,
          lastReps: r.completedReps,
          lastLoadKg: r.loadKg ?? null,
          timesSeen: 1,
          lastSeenAt: new Date(),
          lastFeedback: input.feedback ?? null,
          fatigueIndex: 0,
        })
        .onConflictDoUpdate({
          target: [exercisePerformance.userId, exercisePerformance.exerciseId],
          set: {
            bestReps: sql`GREATEST(${exercisePerformance.bestReps}, ${r.completedReps})`,
            lastReps: r.completedReps,
            lastLoadKg: r.loadKg ?? null,
            timesSeen: sql`${exercisePerformance.timesSeen} + 1`,
            lastSeenAt: new Date(),
            lastFeedback: input.feedback ?? null,
            updatedAt: new Date(),
          },
        });

      // When the client tells us *which round* this result is for, scope the
      // update to that specific (round, exercise) row so a skip in one round
      // can't wipe out a completion of the same exercise in another round.
      const whereClause = r.roundNumber
        ? and(
            eq(sessionExercises.sessionId, id),
            eq(sessionExercises.exerciseId, r.exerciseId),
            eq(sessionExercises.roundNumber, r.roundNumber),
          )
        : and(eq(sessionExercises.sessionId, id), eq(sessionExercises.exerciseId, r.exerciseId));
      await db
        .update(sessionExercises)
        .set({ completedReps: r.completedReps, completedLoadKg: r.loadKg ?? null })
        .where(whereClause);
    }

    // Record any explicitly skipped exercises so history/analytics can
    // attribute them correctly. The completedReps=0 is already persisted
    // above by the per-result loop; here we just append a feedback event
    // capturing what was skipped (with round when known).
    const skipped = input.results.filter((r) => r.skipped);
    if (skipped.length > 0) {
      await db.insert(feedbackEvents).values({
        userId,
        sessionId: id,
        kind: "skip",
        payload: {
          entries: skipped.map((r) => ({
            exerciseId: r.exerciseId,
            roundNumber: r.roundNumber ?? null,
            reason: r.reason ?? null,
          })),
        },
      });
    }

    await db.insert(feedbackEvents).values({
      userId,
      sessionId: id,
      kind: "session_complete",
      payload: { feedback: input.feedback, rpe: input.rpe, totalRounds: input.totalRounds, totalReps: input.totalReps },
    });

    req.log.info({ userId, sessionId: id, feedback: input.feedback }, "session completed");
    res.json(sessionToResponse(updated));
  } catch (err) { next(err); }
});

const importSchema = z.object({
  sessions: z
    .array(
      z.object({
        date: z.number().int().min(0),
        focus: z.string().min(1).max(40).optional(),
        totalRounds: z.number().int().min(0).max(50),
        totalReps: z.number().int().min(0).max(10000),
        durationSeconds: z.number().int().min(0).max(86400),
        completed: z.boolean(),
        feedback: z.enum(["too_hard", "just_right", "too_easy"]).optional(),
      }),
    )
    .max(500),
});

router.post("/sessions/import", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const input = importSchema.parse(req.body);
    if (input.sessions.length === 0) {
      res.json({ imported: 0 });
      return;
    }

    const rows = input.sessions.map((s) => {
      const when = new Date(s.date);
      const dateOnly = when.toISOString().slice(0, 10);
      return {
        userId,
        plannedDate: dateOnly,
        focus: s.focus ?? "imported",
        status: s.completed ? "completed" : "skipped",
        workoutName: "Legacy session",
        workSeconds: 0,
        restSeconds: 0,
        estimatedMinutes: Math.max(1, Math.round(s.durationSeconds / 60)),
        rounds: [] as unknown,
        totalRounds: s.totalRounds,
        totalReps: s.totalReps,
        durationSeconds: s.durationSeconds,
        feedback: s.feedback ?? null,
        plannedAt: when,
        completedAt: s.completed ? when : null,
      };
    });

    await db.insert(sessions).values(rows);

    req.log.info({ userId, imported: rows.length }, "legacy sessions imported");
    res.json({ imported: rows.length });
  } catch (err) { next(err); }
});

const feedbackSchema = z.object({
  feedback: z.enum(["too_hard", "just_right", "too_easy"]),
  rpe: z.number().int().min(1).max(10).optional(),
});

router.post("/sessions/:id/feedback", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id;
    const input = feedbackSchema.parse(req.body);
    const session = await loadOwnedSession(userId, id);
    if (!session) { res.status(404).json({ error: "no_session" }); return; }

    const [updated] = await db
      .update(sessions)
      .set({ feedback: input.feedback, rpe: input.rpe ?? null })
      .where(eq(sessions.id, id))
      .returning();

    // Propagate the rating onto every exercise the user just performed so the
    // coach engine's progressive overload / regression logic actually picks it
    // up on the next session. Without this, exercise_performance.lastFeedback
    // stays null when feedback is submitted post-completion via this route.
    const rounds = (session.rounds as Array<{ exercises: Array<{ id: string }> }>) ?? [];
    const exerciseIds = Array.from(
      new Set(rounds.flatMap((r) => r.exercises.map((e) => e.id))),
    );
    if (exerciseIds.length > 0) {
      const now = new Date();
      for (const exerciseId of exerciseIds) {
        await db
          .insert(exercisePerformance)
          .values({
            userId,
            exerciseId,
            bestReps: 0,
            lastReps: 0,
            lastLoadKg: null,
            timesSeen: 0,
            lastSeenAt: now,
            lastFeedback: input.feedback,
            fatigueIndex: 0,
          })
          .onConflictDoUpdate({
            target: [exercisePerformance.userId, exercisePerformance.exerciseId],
            set: { lastFeedback: input.feedback, updatedAt: now },
          });
      }
    }

    await db.insert(feedbackEvents).values({
      userId,
      sessionId: id,
      kind: "feedback",
      payload: { feedback: input.feedback, rpe: input.rpe },
    });
    res.json(sessionToResponse(updated));
  } catch (err) { next(err); }
});

const subSchema = z.object({
  exerciseId: z.string().min(1).max(80),
  replacementId: z.string().min(1).max(80).optional(),
  reason: swapSkipReasonSchema.optional(),
});

const subOptionsParamsSchema = z.object({
  id: z.string().min(1),
  exerciseId: z.string().min(1).max(80),
});

function exerciseShape(def: ReturnType<typeof getExercise>, level: "beginner" | "intermediate" | "advanced") {
  if (!def) return null;
  const repTarget = parseRepsTarget(def.reps[level]);
  return {
    id: def.id,
    name: def.name,
    category: def.category,
    equipment: def.equipment,
    difficulty: def.difficulty,
    isCompound: def.isCompound,
    imageUrl: def.imageUrl,
    scaler: def.scaler,
    prescription: { reps: repTarget.reps, unit: repTarget.unit, loadKg: null },
  };
}

// Preview alternatives without persisting anything. Used by the in-workout
// swap sheet so the user can pick which alternative to swap in.
router.get("/sessions/:id/substitute-options/:exerciseId", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { id, exerciseId } = subOptionsParamsSchema.parse(req.params);
    const session = await loadOwnedSession(userId, id);
    if (!session) { res.status(404).json({ error: "no_session" }); return; }
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }
    const ctx = await loadUserContext(userId, profile);

    const usedIds: string[] = [];
    const rounds = (session.rounds as Array<{ exercises: Array<{ id: string }> }>) ?? [];
    for (const r of rounds) for (const e of r.exercises) usedIds.push(e.id);

    const candidates = findSubstitutes(exerciseId, ctx, usedIds, 3);
    const alternatives = candidates
      .map((c) => exerciseShape(c, ctx.level))
      .filter((x): x is NonNullable<typeof x> => x !== null);
    res.json({ originalId: exerciseId, alternatives });
  } catch (err) { next(err); }
});

router.post("/sessions/:id/substitute", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id;
    const { exerciseId, replacementId, reason } = subSchema.parse(req.body);
    const session = await loadOwnedSession(userId, id);
    if (!session) { res.status(404).json({ error: "no_session" }); return; }
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }
    const ctx = await loadUserContext(userId, profile);

    const usedIds: string[] = [];
    const rounds = (session.rounds as Array<{ exercises: Array<{ id: string }> }>) ?? [];
    for (const r of rounds) for (const e of r.exercises) usedIds.push(e.id);

    // Always derive the candidate set from the same constraints the swap
    // sheet uses (equipment, injuries, category, dedup vs current rounds)
    // so a tampered client can't slip in an unsafe or off-limits exercise
    // by passing an arbitrary replacementId.
    const candidates = findSubstitutes(exerciseId, ctx, usedIds, 5);
    let replacement;
    if (replacementId) {
      replacement = candidates.find((c) => c.id === replacementId);
      if (!replacement) { res.status(400).json({ error: "invalid_replacement" }); return; }
    } else {
      // Backwards-compatible: server picks the best candidate.
      replacement = findSubstitute(exerciseId, ctx, usedIds);
    }
    if (!replacement) { res.status(409).json({ error: "no_substitute" }); return; }

    const replacementShape = exerciseShape(replacement, ctx.level)!;

    const newRounds = rounds.map((r) => ({
      ...r,
      exercises: r.exercises.map((e) => (e.id === exerciseId ? replacementShape : e)),
    }));
    await db.update(sessions).set({ rounds: newRounds }).where(eq(sessions.id, id));

    await db
      .update(sessionExercises)
      .set({ exerciseId: replacement.id, substitutedFor: exerciseId, prescribedReps: replacementShape.prescription.reps })
      .where(and(eq(sessionExercises.sessionId, id), eq(sessionExercises.exerciseId, exerciseId)));

    await db.insert(feedbackEvents).values({
      userId,
      sessionId: id,
      kind: "substitute",
      payload: { from: exerciseId, to: replacement.id, reason: reason ?? null },
    });

    res.json({ originalId: exerciseId, replacement: replacementShape });
  } catch (err) { next(err); }
});

export default router;
