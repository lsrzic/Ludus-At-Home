import test from "node:test";
import assert from "node:assert/strict";
import {
  buildWeekPlan,
  buildWeeklySplit,
  calculateReadiness,
  calculatePerformanceArc,
  filterPool,
  varietyScore,
  progressedReps,
  progressedLoad,
  findSubstitute,
  getExercise,
  type UserContext,
  type RecentSession,
  type PerformanceRow,
} from "../src/index.ts";

const baseCtx: UserContext = {
  level: "intermediate",
  goal: "strength",
  equipment: ["bodyweight", "dumbbells"],
  trainingDays: "3",
  sessionDuration: "20-30",
  performance: [],
  recentSessions: [],
};

test("buildWeeklySplit returns the correct number of training slots", () => {
  assert.equal(buildWeeklySplit("2", "strength").length, 2);
  assert.equal(buildWeeklySplit("3", "strength").length, 3);
  assert.equal(buildWeeklySplit("4plus", "strength").length, 6);
});

test("buildWeekPlan returns 7 days with the right number of training days", () => {
  const plan = buildWeekPlan(baseCtx, new Date("2026-04-27T00:00:00Z"));
  assert.equal(plan.length, 7);
  assert.equal(plan[0].date, "2026-04-27");
  assert.equal(plan[6].date, "2026-05-03");
  const trainingDays = plan.filter((d) => !d.isRest);
  assert.equal(trainingDays.length, 3);
});

test("filterPool only returns exercises the user has equipment for", () => {
  const pool = filterPool(baseCtx, "lower");
  assert.ok(pool.length > 0, "expected at least one lower-body exercise");
  for (const e of pool) {
    const ok = e.equipment.some((eq) => eq === "bodyweight" || baseCtx.equipment.includes(eq));
    assert.ok(ok, `exercise ${e.id} requires ${e.equipment.join(",")}`);
  }
});

test("calculateReadiness returns a 30-99 score with components", () => {
  const r = calculateReadiness([], "3");
  assert.ok(r.score >= 30 && r.score <= 99, `score out of range: ${r.score}`);
  assert.ok(r.components);
  assert.equal(typeof r.status, "string");
  assert.ok(r.status.length > 0);
});

test("calculateReadiness penalises a session done <12h ago", () => {
  const fresh: RecentSession = {
    date: Date.now() - 2 * 60 * 60 * 1000,
    feedback: "just_right",
    rpe: 7,
    durationSeconds: 1800,
    exerciseIds: ["s1"],
  };
  const rested: RecentSession = {
    date: Date.now() - 60 * 60 * 60 * 1000,
    feedback: "just_right",
    rpe: 6,
    durationSeconds: 1800,
    exerciseIds: ["s1"],
  };
  const tired = calculateReadiness([fresh], "3").score;
  const recovered = calculateReadiness([rested], "3").score;
  assert.ok(tired < recovered, `tired (${tired}) should be lower than recovered (${recovered})`);
});

test("varietyScore penalises exercises seen in recent sessions", () => {
  const seenEx = getExercise("s1");
  const otherEx = getExercise("s19");
  if (!seenEx || !otherEx) return; // skip if catalog ids change
  const recent: RecentSession[] = [
    { date: Date.now() - 86400000, feedback: null, rpe: null, durationSeconds: 1800, exerciseIds: [seenEx.id] },
  ];
  assert.ok(varietyScore(seenEx, recent) > varietyScore(otherEx, recent));
});

test("progressedReps bumps reps when last feedback was too_easy", () => {
  const perf: PerformanceRow = {
    exerciseId: "x", lastReps: 10, lastLoadKg: null, lastFeedback: "too_easy",
    bestReps: 10, bestLoadKg: null, timesSeen: 3, lastSeenAt: new Date(),
  };
  assert.ok(progressedReps(10, perf) > 10);
});

test("progressedReps eases reps when last feedback was too_hard", () => {
  const perf: PerformanceRow = {
    exerciseId: "x", lastReps: 10, lastLoadKg: null, lastFeedback: "too_hard",
    bestReps: 10, bestLoadKg: null, timesSeen: 3, lastSeenAt: new Date(),
  };
  assert.ok(progressedReps(12, perf) < 12);
});

test("progressedLoad bumps weight when last feedback was too_easy", () => {
  const perf: PerformanceRow = {
    exerciseId: "x", lastReps: 8, lastLoadKg: 20, lastFeedback: "too_easy",
    bestReps: 8, bestLoadKg: 20, timesSeen: 3, lastSeenAt: new Date(),
  };
  const next = progressedLoad(perf);
  assert.ok(next !== undefined && next > 20);
});

test("findSubstitute returns a different exercise the user can perform", () => {
  const first = filterPool(baseCtx, "push")[0];
  assert.ok(first, "expected at least one push exercise");
  const sub = findSubstitute(first.id, baseCtx, []);
  assert.ok(sub, "expected a substitute");
  assert.notEqual(sub!.id, first.id);
  assert.ok(sub!.equipment.some((eq) => eq === "bodyweight" || baseCtx.equipment.includes(eq)));
});

test("calculatePerformanceArc returns five capped axes", () => {
  const arc = calculatePerformanceArc([], []);
  for (const key of ["power", "engine", "recovery", "consistency", "mobility"] as const) {
    assert.ok(arc[key].value >= 0 && arc[key].value <= 100, `${key} out of range`);
    assert.ok(["up", "down", "flat"].includes(arc[key].trend));
  }
});
