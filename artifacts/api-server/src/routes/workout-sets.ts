import { Router, type IRouter } from "express";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import {
  db,
  exercises,
  sessions,
  sessionExercises,
  workoutSets,
  workoutSetRounds,
  type Exercise,
  type WorkoutSet,
  type WorkoutSetRound,
} from "@workspace/db";
import { parseRepsTarget } from "@workspace/coach-engine";
import { requireAuth } from "../middlewares/auth";
import { loadProfile } from "../lib/userContext";
import { seedSystemExercises } from "../lib/exercisesSeed";

const router: IRouter = Router();
router.use(requireAuth);

// Format catalog. Only `tabata` is implemented in v1; the others are
// intentionally accepted in input so coaches can save drafts in those
// formats once they ship. The other entries are listed so the picker can
// render them as "coming soon"; gateInput rejects all non-tabata writes.
const FORMATS = [
  "tabata",
  "monsters",
  "pyramids",
  "amrap",
  "circuits",
  "pattern_runs",
  "emom",
  "vines",
  "game",
  "partner",
  "competition",
] as const;

const SCOPES = ["member", "coach"] as const;
const OUTCOMES = ["strength", "cardio", "hybrid"] as const;
const LEVELS = ["beginner", "intermediate", "advanced"] as const;

const TABATA_DEFAULTS = { workSeconds: 20, restSeconds: 10, totalRounds: 8 };

const roundInputSchema = z.object({
  roundNumber: z.number().int().min(1).max(60),
  exerciseId: z.string().min(1).max(80),
  prescribedReps: z.number().int().min(1).max(2000).nullable().optional(),
  prescribedUnit: z.enum(["reps", "sec", "m", "each"]).nullable().optional(),
  cues: z.array(z.string().max(160)).max(10).optional().default([]),
  regressions: z.array(z.string().max(160)).max(10).optional().default([]),
  alternatives: z.array(z.string().max(60)).max(10).optional().default([]),
});

const setInputSchema = z.object({
  scope: z.enum(SCOPES),
  name: z.string().min(1).max(80),
  outcome: z.enum(OUTCOMES),
  level: z.enum(LEVELS),
  format: z.enum(FORMATS),
  published: z.boolean().optional(),
  rounds: z.array(roundInputSchema).min(1).max(30),
});

export function tabataRoundCountError(input: SetInput) {
  if (input.format !== "tabata") return null;
  if (input.rounds.length !== TABATA_DEFAULTS.totalRounds) {
    return { status: 400, body: { error: "tabata_requires_8_rounds" } };
  }
  const expected = new Set(
    Array.from({ length: TABATA_DEFAULTS.totalRounds }, (_, i) => i + 1),
  );
  const seen = new Set<number>();
  for (const r of input.rounds) {
    if (!expected.has(r.roundNumber) || seen.has(r.roundNumber)) {
      return { status: 400, body: { error: "tabata_invalid_round_numbers" } };
    }
    seen.add(r.roundNumber);
  }
  return null;
}

async function exercisesExistError(input: SetInput) {
  const ids = Array.from(new Set(input.rounds.map((r) => r.exerciseId)));
  if (ids.length === 0) return null;
  const rows = await db
    .select({ id: exercises.id })
    .from(exercises)
    .where(inArray(exercises.id, ids));
  const found = new Set(rows.map((r) => r.id));
  const missing = ids.filter((id) => !found.has(id));
  if (missing.length > 0) {
    return { status: 400, body: { error: "exercise_not_found", missing } };
  }
  return null;
}
type SetInput = z.infer<typeof setInputSchema>;

async function isCoach(userId: string): Promise<boolean> {
  const profile = await loadProfile(userId);
  return profile?.role === "coach";
}

function exerciseToLibraryItem(row: Exercise) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    pattern: row.pattern,
    equipment: row.equipment ?? [],
    difficulty: row.difficulty,
    isCompound: row.isCompound,
    reps: row.reps,
    imageUrl: row.imageUrl ?? null,
    scaler: row.scaler ?? null,
    clubbaTags: row.clubbaTags ?? [],
    cues: row.cues ?? [],
    regressions: row.regressions ?? [],
    alternatives: row.alternatives ?? [],
    isSystem: row.isSystem,
    canEdit: false,
    createdBy: row.createdBy ?? null,
  };
}

function prescriptionFor(
  ex: Exercise,
  level: (typeof LEVELS)[number],
  override: { reps: number | null | undefined; unit: string | null | undefined },
) {
  if (override.reps != null) {
    const unit = (override.unit ?? "reps") as "reps" | "sec" | "m" | "each";
    return { reps: override.reps, unit };
  }
  const reps = ex.reps as { beginner: string; intermediate: string; advanced: string };
  const target = reps[level] ?? reps.intermediate;
  return parseRepsTarget(target);
}

async function loadRoundsWithExercises(setId: string, level: string) {
  const rounds = await db
    .select()
    .from(workoutSetRounds)
    .where(eq(workoutSetRounds.setId, setId))
    .orderBy(asc(workoutSetRounds.roundNumber));

  const ids = Array.from(new Set(rounds.map((r) => r.exerciseId)));
  const exRows = ids.length
    ? await db.select().from(exercises).where(inArray(exercises.id, ids))
    : [];
  const exMap = new Map(exRows.map((e) => [e.id, e]));

  return rounds.map((r) => {
    const ex = exMap.get(r.exerciseId);
    return { round: r, exercise: ex ?? null };
  });
}

async function setToResponse(set: WorkoutSet, viewerId: string, viewerIsCoach: boolean) {
  const rows = await loadRoundsWithExercises(set.id, set.level);
  return {
    id: set.id,
    ownerId: set.ownerId,
    scope: set.scope as (typeof SCOPES)[number],
    name: set.name,
    outcome: set.outcome as (typeof OUTCOMES)[number],
    level: set.level as (typeof LEVELS)[number],
    format: set.format as (typeof FORMATS)[number],
    workSeconds: set.workSeconds,
    restSeconds: set.restSeconds,
    totalRounds: set.totalRounds,
    published: set.published,
    canEdit: set.ownerId === viewerId,
    rounds: rows
      .filter((r) => r.exercise != null)
      .map((r) => {
        const ex = r.exercise!;
        const presc = prescriptionFor(ex, set.level as (typeof LEVELS)[number], {
          reps: r.round.prescribedReps,
          unit: r.round.prescribedUnit,
        });
        // Coach-only authoring fields (cues, regressions, alternatives) are
        // a Pro feature. Strip them for non-coach viewers, including non-coach
        // owners who somehow have them on a draft, so a free member who reads
        // a published coach Set never sees the coach's authoring notes.
        return {
          roundNumber: r.round.roundNumber,
          exerciseId: r.round.exerciseId,
          exercise: exerciseToLibraryItem(ex),
          prescription: { reps: presc.reps, unit: presc.unit, loadKg: null },
          cues: viewerIsCoach ? r.round.cues ?? [] : [],
          regressions: viewerIsCoach ? r.round.regressions ?? [] : [],
          alternatives: viewerIsCoach ? r.round.alternatives ?? [] : [],
        };
      }),
    createdAt: set.createdAt.toISOString(),
    updatedAt: set.updatedAt.toISOString(),
  };
}

function applyTimingForFormat(_input: SetInput) {
  // Only tabata reaches this function; gateInput rejects everything else.
  return { ...TABATA_DEFAULTS };
}

export function gateInputPure(
  input: SetInput,
  coach: boolean,
): { input: SetInput; error?: { status: number; body: { error: string } } } {
  if (input.format !== "tabata") {
    return { input, error: { status: 402, body: { error: "format_locked_pro" } } };
  }
  if (input.scope === "coach" && !coach) {
    return { input, error: { status: 403, body: { error: "coach_only" } } };
  }

  const published = input.published ?? false;
  // Member-scope sets are private by definition. Reject explicit publish
  // attempts so a confused (or malicious) client can't try to make a
  // private member set public — there is no UI affordance for this on
  // mobile, but the server must still enforce it.
  if (input.scope === "member" && published) {
    return { input, error: { status: 403, body: { error: "member_cannot_publish" } } };
  }
  if (published && !coach) {
    return { input, error: { status: 403, body: { error: "publish_requires_coach" } } };
  }

  // Strip coach-only authoring fields when the writer is not a coach.
  const safeRounds = coach
    ? input.rounds
    : input.rounds.map((r) => ({ ...r, cues: [], regressions: [], alternatives: [] }));

  return { input: { ...input, rounds: safeRounds, published } };
}

async function gateInput(
  input: SetInput,
  viewerId: string,
): Promise<{ input: SetInput; error?: { status: number; body: { error: string } } }> {
  return gateInputPure(input, await isCoach(viewerId));
}

router.get("/workout-sets", async (req, res, next) => {
  try {
    await seedSystemExercises();
    const userId = req.user!.id;
    const viewerIsCoach = await isCoach(userId);
    const scope = z.enum(SCOPES).optional().parse(req.query.scope);

    const where = scope
      ? and(eq(workoutSets.ownerId, userId), eq(workoutSets.scope, scope))!
      : eq(workoutSets.ownerId, userId);

    const rows = await db
      .select()
      .from(workoutSets)
      .where(where)
      .orderBy(desc(workoutSets.updatedAt));
    const sets = await Promise.all(rows.map((r) => setToResponse(r, userId, viewerIsCoach)));
    res.json({ sets });
  } catch (err) {
    next(err);
  }
});

router.get("/workout-sets/coach", async (req, res, next) => {
  try {
    await seedSystemExercises();
    const userId = req.user!.id;
    const viewerIsCoach = await isCoach(userId);

    const publishedQ = req.query.published;
    const wantsDrafts = publishedQ === "false";

    // SECURITY: non-owner viewers may only see published coach sets. Drafts
    // (`published=false`) belong to their author; we restrict that filter to
    // the viewer's own sets so coaches' WIP material never leaks.
    let where;
    if (wantsDrafts) {
      // Drafts feed: only the viewer's own coach drafts. Non-coaches simply
      // get an empty list (members never have coach-scope sets).
      if (!viewerIsCoach) {
        res.json({ sets: [] });
        return;
      }
      where = and(
        eq(workoutSets.scope, "coach"),
        eq(workoutSets.ownerId, userId),
        eq(workoutSets.published, false),
      )!;
    } else {
      // Default and `published=true`: published coach sets from anyone, plus
      // (for coaches) their own published+draft sets. We just always include
      // published — owners can see their drafts via the drafts query above.
      where = and(eq(workoutSets.scope, "coach"), eq(workoutSets.published, true))!;
    }

    const rows = await db
      .select()
      .from(workoutSets)
      .where(where)
      .orderBy(desc(workoutSets.updatedAt));
    const sets = await Promise.all(rows.map((r) => setToResponse(r, userId, viewerIsCoach)));
    res.json({ sets });
  } catch (err) {
    next(err);
  }
});

router.get("/workout-sets/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const viewerIsCoach = await isCoach(userId);
    const set = (
      await db.select().from(workoutSets).where(eq(workoutSets.id, req.params.id)).limit(1)
    )[0];
    if (!set) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    // Members can read their own member-scope sets, plus any published coach
    // set. Drafts are private to their author.
    const allowed =
      set.ownerId === userId ||
      (set.scope === "coach" && set.published);
    if (!allowed) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json(await setToResponse(set, userId, viewerIsCoach));
  } catch (err) {
    next(err);
  }
});

async function replaceRounds(setId: string, rounds: SetInput["rounds"]) {
  await db.delete(workoutSetRounds).where(eq(workoutSetRounds.setId, setId));
  if (rounds.length === 0) return;
  await db.insert(workoutSetRounds).values(
    rounds.map((r) => ({
      setId,
      roundNumber: r.roundNumber,
      exerciseId: r.exerciseId,
      prescribedReps: r.prescribedReps ?? null,
      prescribedUnit: r.prescribedUnit ?? null,
      cues: r.cues ?? [],
      regressions: r.regressions ?? [],
      alternatives: r.alternatives ?? [],
    })),
  );
}

router.post("/workout-sets", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const parsed = setInputSchema.parse(req.body);
    const gated = await gateInput(parsed, userId);
    if (gated.error) {
      res.status(gated.error.status).json(gated.error.body);
      return;
    }
    const roundCountErr = tabataRoundCountError(gated.input);
    if (roundCountErr) {
      res.status(roundCountErr.status).json(roundCountErr.body);
      return;
    }
    const exErr = await exercisesExistError(gated.input);
    if (exErr) {
      res.status(exErr.status).json(exErr.body);
      return;
    }
    const timing = applyTimingForFormat(gated.input);
    const [created] = await db
      .insert(workoutSets)
      .values({
        ownerId: userId,
        scope: gated.input.scope,
        name: gated.input.name,
        outcome: gated.input.outcome,
        level: gated.input.level,
        format: gated.input.format,
        published: gated.input.published ?? false,
        workSeconds: timing.workSeconds,
        restSeconds: timing.restSeconds,
        totalRounds: timing.totalRounds,
      })
      .returning();
    await replaceRounds(created.id, gated.input.rounds);
    res.json(await setToResponse(created, userId, await isCoach(userId)));
  } catch (err) {
    next(err);
  }
});

router.put("/workout-sets/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const existing = (
      await db.select().from(workoutSets).where(eq(workoutSets.id, req.params.id)).limit(1)
    )[0];
    if (!existing) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    if (existing.ownerId !== userId) {
      res.status(403).json({ error: "not_owner" });
      return;
    }
    const parsed = setInputSchema.parse(req.body);
    const gated = await gateInput(parsed, userId);
    if (gated.error) {
      res.status(gated.error.status).json(gated.error.body);
      return;
    }
    const roundCountErr = tabataRoundCountError(gated.input);
    if (roundCountErr) {
      res.status(roundCountErr.status).json(roundCountErr.body);
      return;
    }
    const exErr = await exercisesExistError(gated.input);
    if (exErr) {
      res.status(exErr.status).json(exErr.body);
      return;
    }
    const timing = applyTimingForFormat(gated.input);
    const [saved] = await db
      .update(workoutSets)
      .set({
        scope: gated.input.scope,
        name: gated.input.name,
        outcome: gated.input.outcome,
        level: gated.input.level,
        format: gated.input.format,
        published: gated.input.published ?? false,
        workSeconds: timing.workSeconds,
        restSeconds: timing.restSeconds,
        totalRounds: timing.totalRounds,
        updatedAt: new Date(),
      })
      .where(eq(workoutSets.id, existing.id))
      .returning();
    await replaceRounds(saved.id, gated.input.rounds);
    res.json(await setToResponse(saved, userId, await isCoach(userId)));
  } catch (err) {
    next(err);
  }
});

router.delete("/workout-sets/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const existing = (
      await db.select().from(workoutSets).where(eq(workoutSets.id, req.params.id)).limit(1)
    )[0];
    if (!existing) {
      res.status(204).end();
      return;
    }
    if (existing.ownerId !== userId) {
      res.status(403).json({ error: "not_owner" });
      return;
    }
    await db.delete(workoutSets).where(eq(workoutSets.id, existing.id));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// Duplicate any set the viewer can read into a new draft owned by them. The
// clone defaults to scope=member, published=false; coaches can promote it
// later via PUT. Useful for forking published coach Sets or copying your own
// Set as a starting point for a variation.
router.post("/workout-sets/:id/duplicate", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const src = (
      await db.select().from(workoutSets).where(eq(workoutSets.id, req.params.id)).limit(1)
    )[0];
    if (!src) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    const allowed = src.ownerId === userId || (src.scope === "coach" && src.published);
    if (!allowed) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    const srcRounds = await db
      .select()
      .from(workoutSetRounds)
      .where(eq(workoutSetRounds.setId, src.id))
      .orderBy(asc(workoutSetRounds.roundNumber));

    const coach = await isCoach(userId);
    // Coach duplicating from Coach's Corner should land back in Coach's Corner
    // as an unpublished draft so the publish/edit workflow continues to work.
    // Members and coaches duplicating their own/published sets get a private
    // member-scope draft.
    const cloneScope: (typeof SCOPES)[number] =
      coach && src.scope === "coach" ? "coach" : "member";

    const [clone] = await db
      .insert(workoutSets)
      .values({
        ownerId: userId,
        scope: cloneScope,
        name: `${src.name} (Copy)`.slice(0, 80),
        outcome: src.outcome,
        level: src.level,
        format: src.format,
        published: false,
        workSeconds: src.workSeconds,
        restSeconds: src.restSeconds,
        totalRounds: src.totalRounds,
      })
      .returning();

    if (srcRounds.length > 0) {
      await db.insert(workoutSetRounds).values(
        srcRounds.map((r) => ({
          setId: clone.id,
          roundNumber: r.roundNumber,
          exerciseId: r.exerciseId,
          prescribedReps: r.prescribedReps,
          prescribedUnit: r.prescribedUnit,
          // Strip coach-only authoring fields when the cloning user is not a
          // coach, mirroring the gating in gateInput().
          cues: coach ? r.cues : [],
          regressions: coach ? r.regressions : [],
          alternatives: coach ? r.alternatives : [],
        })),
      );
    }
    res.json(await setToResponse(clone, userId, coach));
  } catch (err) {
    next(err);
  }
});

router.post("/workout-sets/:id/launch", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const viewerIsCoach = await isCoach(userId);
    const set = (
      await db.select().from(workoutSets).where(eq(workoutSets.id, req.params.id)).limit(1)
    )[0];
    if (!set) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    const allowed =
      set.ownerId === userId || (set.scope === "coach" && set.published);
    if (!allowed) {
      res.status(404).json({ error: "not_found" });
      return;
    }

    const rounds = await loadRoundsWithExercises(set.id, set.level);
    if (rounds.length === 0 || rounds.every((r) => !r.exercise)) {
      res.status(400).json({ error: "set_has_no_exercises" });
      return;
    }

    // Convert authored rounds → GeneratedSession.rounds shape that the player
    // and existing session storage understand. One exercise per round (tabata).
    const plannedRounds = rounds
      .filter((r) => r.exercise != null)
      .map((r) => {
        const ex = r.exercise!;
        const presc = prescriptionFor(ex, set.level as (typeof LEVELS)[number], {
          reps: r.round.prescribedReps,
          unit: r.round.prescribedUnit,
        });
        return {
          roundNumber: r.round.roundNumber,
          exercises: [
            {
              id: ex.id,
              name: ex.name,
              category: ex.category,
              equipment: ex.equipment ?? [],
              difficulty: ex.difficulty,
              isCompound: ex.isCompound,
              imageUrl: ex.imageUrl ?? undefined,
              scaler: ex.scaler ?? undefined,
              prescription: {
                reps: presc.reps,
                unit: presc.unit,
                loadKg: null,
                // Coach cues are a Pro feature; only surface them in the
                // launched session for coach viewers. Free members playing a
                // published coach Set get the prescription without notes.
                notes: viewerIsCoach ? r.round.cues?.[0] : undefined,
              },
            },
          ],
        };
      });

    const today = new Date().toISOString().slice(0, 10);
    // Replace any existing planned session for today — the user explicitly
    // chose this set, so it should be the workout that the player runs.
    await db
      .delete(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.plannedDate, today),
          eq(sessions.status, "planned"),
        ),
      );

    const focus = set.outcome === "cardio" ? "conditioning" : "full_body";
    const estimatedMinutes = Math.max(
      1,
      Math.round(
        (set.totalRounds * (set.workSeconds + set.restSeconds)) / 60,
      ),
    );

    const [created] = await db
      .insert(sessions)
      .values({
        userId,
        plannedDate: today,
        focus,
        status: "planned",
        workoutName: set.name,
        workSeconds: set.workSeconds,
        restSeconds: set.restSeconds,
        estimatedMinutes,
        rounds: plannedRounds,
        readinessSnapshot: 0,
        // Persist the source Set so post-workout history can attribute the
        // completed session back to the authored Set the user ran.
        workoutSetId: set.id,
        workoutSetName: set.name,
      })
      .returning();

    await db.insert(sessionExercises).values(
      plannedRounds.flatMap((r) =>
        r.exercises.map((ex) => ({
          sessionId: created.id,
          exerciseId: ex.id,
          roundNumber: r.roundNumber,
          prescribedReps: ex.prescription.reps,
          prescribedLoadKg: ex.prescription.loadKg ?? null,
        })),
      ),
    );

    res.json({
      sessionId: created.id,
      name: set.name,
      focus,
      rounds: plannedRounds,
      workSeconds: set.workSeconds,
      restSeconds: set.restSeconds,
      estimatedMinutes,
      level: set.level,
      goal: set.outcome,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
