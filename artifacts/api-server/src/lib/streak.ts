import { and, eq } from "drizzle-orm";
import { db, profiles, sessions, type Profile } from "@workspace/db";
import {
  addDaysIso,
  computeCurrentStreak,
  isoDay,
  reconcileStreak,
  todayUtcIso,
} from "./streak-core";

export type {
  ReconcileInput,
  ReconcileResult,
} from "./streak-core";
export { reconcileStreak, computeCurrentStreak } from "./streak-core";

export interface StreakSummary {
  currentStreak: number;
  freezesAvailable: number;
  frozenDates: string[];
  lastFrozenDate: string | null;
  showFirstFreezeNote: boolean;
}

export async function getStreakSummary(userId: string): Promise<StreakSummary | null> {
  const profileRows = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  const profile = profileRows[0];
  if (!profile) return null;

  const sessionRows = await db
    .select({ completedAt: sessions.completedAt, plannedAt: sessions.plannedAt, status: sessions.status })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), eq(sessions.status, "completed")));

  const trainedDays = new Set<string>();
  for (const s of sessionRows) {
    const when = s.completedAt ?? s.plannedAt;
    if (when) trainedDays.add(isoDay(when));
  }

  const today = todayUtcIso();
  const freezeSince = profile.freezeSince ?? today;
  const priorDayTrained = trainedDays.has(addDaysIso(freezeSince, -1));

  const state = reconcileStreak({
    freezeSince: profile.freezeSince,
    initialBalance: profile.streakFreezeBalance,
    initialFrozen: profile.streakFrozenDates ?? [],
    trainedDays,
    today,
    priorDayTrained,
  });

  const sortedFrozen = Array.from(state.frozen).sort();
  const prevFrozen = (profile.streakFrozenDates ?? []).slice().sort();
  const changed =
    state.balance !== profile.streakFreezeBalance ||
    state.freezeSince !== profile.freezeSince ||
    sortedFrozen.length !== prevFrozen.length ||
    sortedFrozen.some((d, i) => d !== prevFrozen[i]);

  if (changed) {
    await db
      .update(profiles)
      .set({
        streakFreezeBalance: state.balance,
        streakFrozenDates: sortedFrozen,
        lastFreezeAccrualDate: today,
        freezeSince: state.freezeSince,
        updatedAt: new Date(),
      })
      .where(eq(profiles.userId, userId));
  }

  const currentStreak = computeCurrentStreak(trainedDays, state.frozen, today);
  const lastFrozenDate = sortedFrozen.length > 0 ? sortedFrozen[sortedFrozen.length - 1] : null;
  const showFirstFreezeNote = sortedFrozen.length > 0 && !profile.freezeFirstUseShown;

  return {
    currentStreak,
    freezesAvailable: state.balance,
    frozenDates: sortedFrozen,
    lastFrozenDate,
    showFirstFreezeNote,
  };
}

export async function dismissFirstFreezeNote(userId: string): Promise<void> {
  await db
    .update(profiles)
    .set({ freezeFirstUseShown: true, updatedAt: new Date() })
    .where(eq(profiles.userId, userId));
}

export type { Profile };
