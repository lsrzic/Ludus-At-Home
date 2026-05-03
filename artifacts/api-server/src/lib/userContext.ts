import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import {
  db,
  exercisePerformance,
  feedbackEvents,
  profiles,
  sessions,
  sessionExercises,
  type Profile,
} from "@workspace/db";
import type {
  EquipmentType,
  GoalType,
  LevelType,
  PerformanceRow,
  RecentRejection,
  RecentSession,
  SwapSkipReason,
  UserContext,
} from "@workspace/coach-engine";

const VALID_REASONS: ReadonlySet<SwapSkipReason> = new Set([
  "hurts",
  "no_equipment",
  "too_easy",
  "boring",
  "other",
]);

function isReason(v: unknown): v is SwapSkipReason {
  return typeof v === "string" && VALID_REASONS.has(v as SwapSkipReason);
}

export async function loadProfile(userId: string): Promise<Profile | null> {
  const rows = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function loadUserContext(userId: string, profile: Profile): Promise<UserContext> {
  const perfRows = await db
    .select()
    .from(exercisePerformance)
    .where(eq(exercisePerformance.userId, userId));
  const performance: PerformanceRow[] = perfRows.map((r) => ({
    exerciseId: r.exerciseId,
    bestReps: r.bestReps,
    lastReps: r.lastReps,
    lastLoadKg: r.lastLoadKg,
    lastSeenAt: r.lastSeenAt,
    lastFeedback: r.lastFeedback,
    timesSeen: r.timesSeen,
  }));

  const recentRows = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.userId, userId), eq(sessions.status, "completed")))
    .orderBy(desc(sessions.completedAt))
    .limit(10);

  const recentSessions: RecentSession[] = await Promise.all(
    recentRows.map(async (s) => {
      const exs = await db
        .select()
        .from(sessionExercises)
        .where(eq(sessionExercises.sessionId, s.id));
      return {
        date: (s.completedAt ?? s.plannedAt).getTime(),
        feedback: s.feedback,
        rpe: s.rpe,
        durationSeconds: s.durationSeconds,
        exerciseIds: exs.map((e) => e.exerciseId),
      };
    }),
  );
  recentSessions.reverse();

  // Pull recent skip/swap events so the coach engine can demote (or for
  // "hurts", outright skip) exercises the user keeps rejecting.
  const REJECTION_LOOKBACK_DAYS = 30;
  const cutoff = new Date(Date.now() - REJECTION_LOOKBACK_DAYS * 24 * 60 * 60 * 1000);
  const fbRows = await db
    .select()
    .from(feedbackEvents)
    .where(
      and(
        eq(feedbackEvents.userId, userId),
        inArray(feedbackEvents.kind, ["skip", "substitute"]),
        gte(feedbackEvents.createdAt, cutoff),
      ),
    )
    .orderBy(sql`${feedbackEvents.createdAt} DESC`)
    .limit(200);

  const recentRejections: RecentRejection[] = [];
  for (const row of fbRows) {
    const at = row.createdAt.getTime();
    const payload = row.payload as Record<string, unknown> | null;
    if (!payload) continue;
    if (row.kind === "substitute") {
      const reason = payload.reason;
      const from = payload.from;
      if (typeof from === "string" && isReason(reason)) {
        recentRejections.push({ exerciseId: from, reason, kind: "substitute", at });
      }
    } else if (row.kind === "skip") {
      const entries = payload.entries;
      if (Array.isArray(entries)) {
        for (const e of entries) {
          if (e && typeof e === "object") {
            const ex = (e as Record<string, unknown>).exerciseId;
            const reason = (e as Record<string, unknown>).reason;
            if (typeof ex === "string" && isReason(reason)) {
              recentRejections.push({ exerciseId: ex, reason, kind: "skip", at });
            }
          }
        }
      }
    }
  }

  return {
    level: profile.level as LevelType,
    goal: profile.goal as GoalType,
    equipment: profile.equipment as EquipmentType[],
    trainingDays: profile.trainingDays as UserContext["trainingDays"],
    sessionDuration: profile.sessionDuration as UserContext["sessionDuration"],
    performance,
    recentSessions,
    recentRejections,
  };
}
