// Pure, dependency-free streak-freeze ledger math. Kept separate from
// `streak.ts` so unit tests can import it without dragging in the workspace
// database client.

const DAY_MS = 86400000;
export const FREEZE_CAP = 2;
export const ACCRUAL_DAYS = 7;

export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function todayUtcIso(): string {
  return isoDay(new Date());
}

export function addDaysIso(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00.000Z");
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
}

export function diffDays(a: string, b: string): number {
  const da = new Date(a + "T00:00:00.000Z").getTime();
  const db = new Date(b + "T00:00:00.000Z").getTime();
  return Math.round((da - db) / DAY_MS);
}

export interface ReconcileInput {
  freezeSince: string | null;
  initialBalance: number;
  initialFrozen: string[];
  trainedDays: Set<string>;
  today: string;
  // Whether the day immediately before freezeSince was a training day. Used
  // so users with an existing live streak don't get unfairly broken on day 1
  // of the ledger going live.
  priorDayTrained?: boolean;
}

export interface ReconcileResult {
  balance: number;
  frozen: Set<string>;
  freezeSince: string;
  newlyConsumed: boolean;
}

/**
 * Pure, chronological state machine for the streak-freeze ledger. Walks each
 * day from `freezeSince` up to (but not including) `today` in order:
 *
 *   - Trained day: increments the trailing-trained counter and keeps the
 *     streak alive. Every ACCRUAL_DAYS *trained* days (a perfect rolling
 *     week of actual activity, not freezes) grants +1 freeze (capped at
 *     FREEZE_CAP).
 *   - Already-frozen day: keeps the streak alive but doesn't count toward
 *     the next accrual.
 *   - Missed day: if the streak is currently alive AND the user has a
 *     freeze that was already banked *before* this day, consume one to
 *     mark the day frozen. Otherwise the streak breaks and the trained
 *     counter resets. Freezes accrued later in the walk can never be
 *     applied to an earlier missed day, which prevents retroactive grants.
 *
 * Today itself is intentionally not processed — it isn't a "missed day"
 * until UTC midnight rolls over.
 */
export function reconcileStreak(input: ReconcileInput): ReconcileResult {
  const freezeSince = input.freezeSince ?? input.today;
  const frozen = new Set<string>(input.initialFrozen);
  let balance = input.initialBalance;
  let trainedSinceAccrual = 0;
  let streakAlive = !!input.priorDayTrained;
  let newlyConsumed = false;

  let day = freezeSince;
  while (diffDays(input.today, day) > 0) {
    const trained = input.trainedDays.has(day);
    const alreadyFrozen = frozen.has(day);

    if (trained) {
      trainedSinceAccrual++;
      streakAlive = true;
      if (trainedSinceAccrual >= ACCRUAL_DAYS) {
        balance = Math.min(FREEZE_CAP, balance + 1);
        trainedSinceAccrual = 0;
      }
    } else if (alreadyFrozen) {
      streakAlive = true;
    } else if (streakAlive && balance > 0) {
      frozen.add(day);
      balance--;
      newlyConsumed = true;
    } else {
      streakAlive = false;
      trainedSinceAccrual = 0;
    }

    day = addDaysIso(day, 1);
  }

  return { balance, frozen, freezeSince, newlyConsumed };
}

export function computeCurrentStreak(
  trainedDays: Set<string>,
  frozen: Set<string>,
  today: string,
): number {
  let count = 0;
  if (trainedDays.has(today)) count = 1;
  let cursor = addDaysIso(today, -1);
  for (let i = 0; i < 365; i++) {
    if (trainedDays.has(cursor) || frozen.has(cursor)) {
      count++;
      cursor = addDaysIso(cursor, -1);
    } else {
      break;
    }
  }
  return count;
}
