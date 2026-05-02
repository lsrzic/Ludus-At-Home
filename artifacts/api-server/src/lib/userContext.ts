import { and, desc, eq } from "drizzle-orm";
import {
  db,
  exercisePerformance,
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
  RecentSession,
  UserContext,
} from "@workspace/coach-engine";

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

  return {
    level: profile.level as LevelType,
    goal: profile.goal as GoalType,
    equipment: profile.equipment as EquipmentType[],
    trainingDays: profile.trainingDays as UserContext["trainingDays"],
    sessionDuration: profile.sessionDuration as UserContext["sessionDuration"],
    performance,
    recentSessions,
  };
}
