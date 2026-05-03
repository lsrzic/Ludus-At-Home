import { describe, it } from "node:test";
import assert from "node:assert/strict";
// eslint-disable-next-line import/extensions -- run via `node --test` which requires the .ts extension; tsconfig excludes *.test.ts.
import { reconcileStreak, computeCurrentStreak } from "./streak-core.ts";

// Helpers --------------------------------------------------------------------

function days(start: string, count: number): string[] {
  const out: string[] = [];
  const d = new Date(start + "T00:00:00.000Z");
  for (let i = 0; i < count; i++) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00.000Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// --- Tests ------------------------------------------------------------------

describe("streak ledger reconcile", () => {
  it("grants +1 freeze after a perfect 7-day trained streak", () => {
    const start = "2026-01-01";
    const trained = new Set(days(start, 7));
    const today = addDays(start, 7); // 8th day, walk processes days 1..7
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 0,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    assert.equal(r.balance, 1);
    assert.equal(r.frozen.size, 0);
  });

  it("does not grant a freeze for a sparse week (only 3 trained days)", () => {
    const start = "2026-01-01";
    const trained = new Set([start, addDays(start, 2), addDays(start, 4)]);
    const today = addDays(start, 7);
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 0,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    // Streak breaks on first miss (day 1), no freezes accrued.
    assert.equal(r.balance, 0);
    assert.equal(r.frozen.size, 0);
  });

  it("missing a day with zero freezes breaks the streak", () => {
    const start = "2026-01-01";
    // Train days 0..2, miss day 3, train day 4
    const trained = new Set([start, addDays(start, 1), addDays(start, 2), addDays(start, 4)]);
    const today = addDays(start, 5);
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 0,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    assert.equal(r.frozen.size, 0);
    const streak = computeCurrentStreak(trained, r.frozen, today);
    // Today not trained; yesterday (day 4) trained but day 3 missed and not
    // frozen → streak counts only day 4.
    assert.equal(streak, 1);
  });

  it("missing a day with one freeze preserves the streak", () => {
    const start = "2026-01-01";
    // Train days 0..2, miss day 3, train day 4
    const trained = new Set([start, addDays(start, 1), addDays(start, 2), addDays(start, 4)]);
    const today = addDays(start, 5);
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 1,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    assert.equal(r.balance, 0);
    assert.deepEqual([...r.frozen], [addDays(start, 3)]);
    assert.equal(r.newlyConsumed, true);
    const streak = computeCurrentStreak(trained, r.frozen, today);
    // Day 4 trained + day 3 frozen + days 0-2 trained = 5
    assert.equal(streak, 5);
  });

  it("two consecutive misses with one freeze break on the second miss", () => {
    const start = "2026-01-01";
    // Train day 0, miss days 1 and 2
    const trained = new Set([start]);
    const today = addDays(start, 3);
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 1,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    // Day 1 consumed the only freeze; day 2 has no freeze available → break.
    assert.equal(r.balance, 0);
    assert.deepEqual([...r.frozen], [addDays(start, 1)]);
    const streak = computeCurrentStreak(trained, r.frozen, today);
    assert.equal(streak, 0);
  });

  it("does not retroactively apply a freeze accrued later in the walk", () => {
    // Setup: user trains days 0..6 (earns +1 freeze at day 6 boundary), but
    // day 0 should never be retroactively frozen even if balance becomes >0
    // later. Specifically: miss day 0, train days 1..7. The day-0 miss must
    // break the streak because no freeze existed yet.
    const start = "2026-01-01";
    const trained = new Set(days(addDays(start, 1), 7));
    const today = addDays(start, 8);
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 0,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    // Day 0 missed with no balance and no prior streak → no freeze used.
    assert.equal(r.frozen.size, 0);
    // But the 7-day trained run on days 1..7 still earns +1.
    assert.equal(r.balance, 1);
  });

  it("respects the cap of 2 banked freezes", () => {
    const start = "2026-01-01";
    // 21 trained days = 3 weekly accruals, but cap at 2.
    const trained = new Set(days(start, 21));
    const today = addDays(start, 21);
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 0,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    assert.equal(r.balance, 2);
  });

  it("frozen days do not count toward the next accrual", () => {
    const start = "2026-01-01";
    // Train days 0..4 (5), miss day 5 (frozen), train day 6. That's 6
    // trained days plus 1 frozen day. If frozen counted toward accrual we
    // would hit 7 and earn +1 freeze. We must NOT — total trained = 6.
    const trained = new Set([
      ...days(start, 5),
      addDays(start, 6),
    ]);
    const today = addDays(start, 7);
    const r = reconcileStreak({
      freezeSince: start,
      initialBalance: 1, // pre-banked so day 5 can be frozen
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    assert.equal(r.frozen.has(addDays(start, 5)), true);
    // Started with 1, consumed for day 5, no accrual yet → 0.
    assert.equal(r.balance, 0);
  });

  it("is idempotent — re-running with persisted state yields same result", () => {
    const start = "2026-01-01";
    const trained = new Set([start, addDays(start, 1), addDays(start, 2), addDays(start, 4)]);
    const today = addDays(start, 5);
    const first = reconcileStreak({
      freezeSince: start,
      initialBalance: 1,
      initialFrozen: [],
      trainedDays: trained,
      today,
    });
    const second = reconcileStreak({
      freezeSince: start,
      initialBalance: first.balance,
      initialFrozen: [...first.frozen],
      trainedDays: trained,
      today,
    });
    assert.equal(second.balance, first.balance);
    assert.deepEqual([...second.frozen].sort(), [...first.frozen].sort());
    assert.equal(second.newlyConsumed, false);
  });
});
