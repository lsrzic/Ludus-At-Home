import { and, eq, gte } from "drizzle-orm";
import {
  db,
  sessions,
  sessionExercises,
  type Session,
} from "@workspace/db";
import {
  generateSession,
  type GeneratedSession,
  type UserContext,
  type SplitFocus,
  buildWeekPlan,
  estimatedMinutesFor,
} from "@workspace/coach-engine";

export function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function weekStartFor(date: Date): Date {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay();
  const diff = (day + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - diff);
  return d;
}

export async function findOrCreateTodaySession(
  userId: string,
  ctx: UserContext,
  readinessScore: number,
  focus: SplitFocus | null,
): Promise<{ session: Session; workout: GeneratedSession }> {
  const today = todayDateString();
  const existing = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.userId, userId), eq(sessions.plannedDate, today), eq(sessions.status, "planned")))
    .limit(1);

  if (existing[0]) {
    const s = existing[0];
    const workout: GeneratedSession = {
      name: s.workoutName,
      focus: s.focus as SplitFocus,
      rounds: s.rounds as GeneratedSession["rounds"],
      workSeconds: s.workSeconds,
      restSeconds: s.restSeconds,
      estimatedMinutes: s.estimatedMinutes,
      level: ctx.level,
      goal: ctx.goal,
    };
    return { session: s, workout };
  }

  const todayDate = new Date(today + "T00:00:00.000Z");
  const ws = weekStartFor(todayDate);
  const plan = buildWeekPlan(ctx, ws);
  const todayPlanned = plan.find((p) => p.date === today);
  const chosenFocus: SplitFocus = focus ?? (todayPlanned?.isRest ? "recovery" : (todayPlanned?.focus ?? "full_body"));

  const workout = generateSession(ctx, { focus: chosenFocus, readinessScore });

  const [created] = await db
    .insert(sessions)
    .values({
      userId,
      plannedDate: today,
      focus: chosenFocus,
      status: "planned",
      workoutName: workout.name,
      workSeconds: workout.workSeconds,
      restSeconds: workout.restSeconds,
      estimatedMinutes: workout.estimatedMinutes,
      rounds: workout.rounds,
      readinessSnapshot: readinessScore,
    })
    .returning();

  await db.insert(sessionExercises).values(
    workout.rounds.flatMap((r) =>
      r.exercises.map((ex) => ({
        sessionId: created.id,
        exerciseId: ex.id,
        roundNumber: r.roundNumber,
        prescribedReps: ex.prescription.reps,
        prescribedLoadKg: ex.prescription.loadKg ?? null,
      })),
    ),
  );

  return { session: created, workout };
}

export async function regenerateTodaySession(
  userId: string,
  ctx: UserContext,
  readinessScore: number,
  focus: SplitFocus | null,
): Promise<{ session: Session; workout: GeneratedSession }> {
  const today = todayDateString();
  await db
    .delete(sessions)
    .where(and(eq(sessions.userId, userId), eq(sessions.plannedDate, today), eq(sessions.status, "planned")));
  return findOrCreateTodaySession(userId, ctx, readinessScore, focus);
}

export function workoutToResponse(s: Session, workout: GeneratedSession) {
  return {
    sessionId: s.id,
    name: workout.name,
    focus: workout.focus,
    rounds: workout.rounds,
    workSeconds: workout.workSeconds,
    restSeconds: workout.restSeconds,
    estimatedMinutes: workout.estimatedMinutes,
    level: workout.level,
    goal: workout.goal,
  };
}

export { estimatedMinutesFor };
