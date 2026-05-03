import {
  EXERCISES,
  ExerciseDef,
  EquipmentType,
  GoalType,
  LevelType,
  Pattern,
  getExercise,
  parseRepsTarget,
} from "./exercises";

export * from "./exercises";

// ─── Types ──────────────────────────────────────────────────────────────────

export type SplitFocus =
  | "push"
  | "pull"
  | "lower"
  | "full_body"
  | "conditioning"
  | "recovery";

export interface PrescribedExercise {
  id: string;
  name: string;
  category: string;
  equipment: string[];
  difficulty: number;
  isCompound: boolean;
  imageUrl?: string;
  scaler?: string;
  prescription: {
    reps: number;
    unit: "reps" | "sec" | "m" | "each";
    loadKg?: number | null;
    notes?: string;
  };
}

export interface PlannedRound {
  roundNumber: number;
  exercises: PrescribedExercise[];
}

export interface GeneratedSession {
  name: string;
  focus: SplitFocus;
  rounds: PlannedRound[];
  workSeconds: number;
  restSeconds: number;
  estimatedMinutes: number;
  level: LevelType;
  goal: GoalType;
}

export interface PerformanceRow {
  exerciseId: string;
  bestReps: number;
  lastReps: number;
  lastLoadKg?: number | null;
  lastSeenAt?: Date | null;
  lastFeedback?: string | null;
  timesSeen: number;
}

export interface RecentSession {
  date: number; // ms
  feedback?: string | null;
  rpe?: number | null;
  durationSeconds?: number | null;
  exerciseIds: string[];
}

export type SwapSkipReason = "hurts" | "no_equipment" | "too_easy" | "boring" | "other";

export interface RecentRejection {
  exerciseId: string;
  reason: SwapSkipReason;
  kind: "skip" | "substitute";
  at: number; // ms
}

export interface UserContext {
  level: LevelType;
  goal: GoalType;
  equipment: EquipmentType[];
  trainingDays: "2" | "3" | "4plus";
  sessionDuration: "10-15" | "20-30" | "30+";
  performance: PerformanceRow[];
  recentSessions: RecentSession[];
  recentRejections?: RecentRejection[];
}

// ─── Weekly split selection ─────────────────────────────────────────────────

const SPLITS: Record<string, SplitFocus[]> = {
  "2": ["full_body", "conditioning"],
  "3": ["push", "pull", "lower"],
  "4plus": ["push", "pull", "lower", "conditioning", "full_body", "recovery"],
};

const STRENGTH_ROTATION = ["push", "pull", "lower", "full_body"] as const;

export function buildWeeklySplit(
  trainingDays: UserContext["trainingDays"],
  goal: GoalType,
): SplitFocus[] {
  const base = SPLITS[trainingDays] ?? SPLITS["3"];
  if (goal === "cardio") {
    return base.map((f) => (f === "full_body" ? "conditioning" : f));
  }
  if (goal === "strength") {
    return base.map((f, i) => (f === "conditioning" ? STRENGTH_ROTATION[i % STRENGTH_ROTATION.length] : f));
  }
  return base;
}

const TRAINING_DAY_INDEXES: Record<UserContext["trainingDays"], number[]> = {
  "2": [1, 4],
  "3": [1, 3, 5],
  "4plus": [1, 2, 3, 5, 6],
};

export interface PlannedDayDescriptor {
  date: string; // YYYY-MM-DD
  focus: SplitFocus;
  estimatedMinutes: number;
  isRest: boolean;
}

export function buildWeekPlan(
  ctx: UserContext,
  weekStart: Date,
): PlannedDayDescriptor[] {
  const trainingIdxs = new Set(TRAINING_DAY_INDEXES[ctx.trainingDays]);
  const split = buildWeeklySplit(ctx.trainingDays, ctx.goal);
  const minutes = estimatedMinutesFor(ctx.sessionDuration);

  const days: PlannedDayDescriptor[] = [];
  let trainingIdx = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setUTCDate(weekStart.getUTCDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    const isTraining = trainingIdxs.has(i);
    if (isTraining) {
      const focus = split[trainingIdx % split.length];
      trainingIdx++;
      days.push({ date: dateStr, focus, estimatedMinutes: minutes, isRest: false });
    } else {
      days.push({ date: dateStr, focus: "recovery", estimatedMinutes: 0, isRest: true });
    }
  }
  return days;
}

export function estimatedMinutesFor(sd: UserContext["sessionDuration"]): number {
  if (sd === "10-15") return 15;
  if (sd === "20-30") return 25;
  return 35;
}

// ─── Pool filtering ─────────────────────────────────────────────────────────

const PATTERNS_FOR_FOCUS: Record<SplitFocus, Pattern[]> = {
  push: ["push", "core"],
  pull: ["pull", "core"],
  lower: ["squat", "hinge", "core"],
  full_body: ["push", "pull", "squat", "hinge", "core", "full_body"],
  conditioning: ["full_body", "locomotion", "jump", "squat", "hinge"],
  recovery: ["core", "hinge"],
};

// Exercises the user has recently flagged as painful are dropped from the pool
// outright for a cool-down window. Other reasons (boring / too_easy /
// no_equipment) only apply a soft scoring penalty via rejectionPenalty().
const HURTS_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function hurtingExerciseIds(ctx: UserContext, now = Date.now()): Set<string> {
  const out = new Set<string>();
  const rejs = ctx.recentRejections;
  if (!rejs) return out;
  for (const r of rejs) {
    if (r.reason === "hurts" && now - r.at < HURTS_COOLDOWN_MS) out.add(r.exerciseId);
  }
  return out;
}

export function filterPool(
  ctx: UserContext,
  focus: SplitFocus,
): ExerciseDef[] {
  const maxDiff = ctx.level === "beginner" ? 1 : ctx.level === "intermediate" ? 2 : 3;
  const allowedPatterns = new Set<Pattern>(PATTERNS_FOR_FOCUS[focus]);
  const blocked = hurtingExerciseIds(ctx);
  return EXERCISES.filter((e) => {
    if (blocked.has(e.id)) return false;
    if (e.difficulty > maxDiff) return false;
    const equipOk = e.equipment.some((eq) => eq === "bodyweight" || ctx.equipment.includes(eq));
    if (!equipOk) return false;
    if (!allowedPatterns.has(e.pattern)) return false;
    if (focus === "conditioning" && e.category === "strength" && !e.isCompound) return false;
    return true;
  });
}

// Soft penalty for non-"hurts" rejections so the scorer demotes (but does not
// outright forbid) exercises the user keeps swapping or skipping. Lower = more
// preferred. Recent events weigh more than older ones.
const REJECTION_LOOKBACK_MS = 21 * 24 * 60 * 60 * 1000; // 21 days
export function rejectionPenalty(
  ex: ExerciseDef,
  rejections: RecentRejection[] | undefined,
  now = Date.now(),
): number {
  if (!rejections || rejections.length === 0) return 0;
  let score = 0;
  for (const r of rejections) {
    if (r.exerciseId !== ex.id) continue;
    const age = now - r.at;
    if (age > REJECTION_LOOKBACK_MS) continue;
    // Decay linearly from 1.0 (now) → 0.0 (lookback boundary).
    const recency = Math.max(0, 1 - age / REJECTION_LOOKBACK_MS);
    const weight =
      r.reason === "hurts" ? 40
      : r.reason === "no_equipment" ? 25
      : r.reason === "boring" ? 18
      : r.reason === "too_easy" ? 10
      : 8; // other
    score += weight * recency;
  }
  return score;
}

// ─── Variety scoring ────────────────────────────────────────────────────────

export function varietyScore(
  ex: ExerciseDef,
  recent: RecentSession[],
): number {
  let score = 0;
  // Lower is better. Penalize exercises seen recently.
  for (let i = 0; i < Math.min(3, recent.length); i++) {
    const session = recent[recent.length - 1 - i];
    if (session.exerciseIds.includes(ex.id)) {
      score += (3 - i) * 10;
    }
  }
  return score;
}

// ─── Progressive overload ───────────────────────────────────────────────────

export function progressedReps(
  baseReps: number,
  perf: PerformanceRow | undefined,
): number {
  if (!perf) return baseReps;
  const fb = perf.lastFeedback;
  if (fb === "too_easy") return Math.max(baseReps, Math.round(perf.lastReps * 1.1) + 1);
  if (fb === "just_right") return Math.max(baseReps, Math.round(perf.lastReps * 1.05));
  if (fb === "too_hard") return Math.max(Math.round(baseReps * 0.85), Math.round(perf.lastReps * 0.95));
  return baseReps;
}

export function progressedLoad(
  perf: PerformanceRow | undefined,
): number | undefined {
  if (!perf || !perf.lastLoadKg) return undefined;
  const fb = perf.lastFeedback;
  if (fb === "too_easy") return Math.round((perf.lastLoadKg + 1.25) * 4) / 4;
  if (fb === "just_right") return perf.lastLoadKg;
  if (fb === "too_hard") return Math.max(0.5, perf.lastLoadKg - 1.25);
  return perf.lastLoadKg;
}

// ─── Volume by readiness ────────────────────────────────────────────────────

export function pickRoundCount(
  ctx: UserContext,
  readinessScore: number,
): number {
  const base = ctx.sessionDuration === "10-15" ? 4 : ctx.sessionDuration === "20-30" ? 6 : 8;
  if (readinessScore < 50) return Math.max(3, base - 2);
  if (readinessScore < 65) return Math.max(4, base - 1);
  return base;
}

export function pickWorkSeconds(
  ctx: UserContext,
  readinessScore: number,
): number {
  const base = ctx.sessionDuration === "10-15" ? 180 : ctx.sessionDuration === "20-30" ? 240 : 300;
  if (readinessScore < 50) return Math.max(120, base - 60);
  return base;
}

// ─── Round building ─────────────────────────────────────────────────────────

const WORKOUT_NAMES = [
  "Arena Breaker", "Iron Tide", "Forge & Fire", "The Gladiator", "Iron Crucible",
  "Shield Wall", "Colosseum", "Titan Protocol", "War Machine", "Iron Storm",
  "Spartan Code", "Roman Fire", "Battle Forged", "Iron Will", "The Arena",
];

function pickName(seed: number): string {
  return WORKOUT_NAMES[seed % WORKOUT_NAMES.length];
}

function prescribe(ex: ExerciseDef, ctx: UserContext, perf: PerformanceRow | undefined): PrescribedExercise {
  const repStr = ex.reps[ctx.level];
  const target = parseRepsTarget(repStr);
  const reps = target.unit === "reps" || target.unit === "each"
    ? progressedReps(target.reps, perf)
    : target.reps;
  const load = progressedLoad(perf);
  const notes = perf?.lastFeedback === "too_easy"
    ? "Push the load — last time felt too easy"
    : perf?.lastFeedback === "too_hard"
    ? "Hold load and tighten form"
    : undefined;
  return {
    id: ex.id,
    name: ex.name,
    category: ex.category,
    equipment: ex.equipment,
    difficulty: ex.difficulty,
    isCompound: ex.isCompound,
    imageUrl: ex.imageUrl,
    scaler: ex.scaler,
    prescription: {
      reps,
      unit: target.unit,
      loadKg: load ?? null,
      notes,
    },
  };
}

export interface GenerateOptions {
  focus: SplitFocus;
  readinessScore: number;
  seed?: number;
}

export function generateSession(
  ctx: UserContext,
  opts: GenerateOptions,
): GeneratedSession {
  const seed = opts.seed ?? Date.now();
  const numRounds = pickRoundCount(ctx, opts.readinessScore);
  const workSeconds = pickWorkSeconds(ctx, opts.readinessScore);
  const restSeconds = 60;
  const exercisesPerRound = ctx.level === "beginner" ? 3 : ctx.level === "intermediate" ? 4 : 5;

  const pool = filterPool(ctx, opts.focus);
  const perfMap = new Map(ctx.performance.map((p) => [p.exerciseId, p]));

  const rounds: PlannedRound[] = [];
  // For each round pick exercises with low variety penalty + minimal repeats
  let usedAcrossSession = new Set<string>();

  for (let r = 0; r < numRounds; r++) {
    const ranked = [...pool]
      .filter((ex) => !usedAcrossSession.has(ex.id) || pool.length < exercisesPerRound * (r + 1))
      .map((ex) => ({
        ex,
        score:
          varietyScore(ex, ctx.recentSessions) +
          rejectionPenalty(ex, ctx.recentRejections) +
          (perfMap.get(ex.id)?.timesSeen ?? 0) * 0.3 +
          ((seed + r * 17 + ex.id.charCodeAt(0)) % 7),
      }))
      .sort((a, b) => a.score - b.score);

    const picks: PrescribedExercise[] = [];
    for (const { ex } of ranked) {
      if (picks.length >= exercisesPerRound) break;
      if (picks.find((p) => p.id === ex.id)) continue;
      picks.push(prescribe(ex, ctx, perfMap.get(ex.id)));
      usedAcrossSession.add(ex.id);
    }
    if (picks.length === 0 && pool.length > 0) {
      picks.push(prescribe(pool[0], ctx, perfMap.get(pool[0].id)));
    }
    rounds.push({ roundNumber: r + 1, exercises: picks });
  }

  const estimatedMinutes = Math.round((numRounds * (workSeconds + restSeconds)) / 60);

  return {
    name: pickName(seed),
    focus: opts.focus,
    rounds,
    workSeconds,
    restSeconds,
    estimatedMinutes,
    level: ctx.level,
    goal: ctx.goal,
  };
}

// ─── Readiness ──────────────────────────────────────────────────────────────

export interface ReadinessResult {
  score: number;
  status: string;
  statusColor: string;
  delta: number;
  components: {
    recovery: number;
    feedback: number;
    volume: number;
    streak: number;
  };
}

export function calculateReadiness(
  recent: RecentSession[],
  trainingDays: UserContext["trainingDays"],
): ReadinessResult {
  if (recent.length === 0) {
    return {
      score: 72,
      status: "READY TO BEGIN",
      statusColor: "#9B1D20",
      delta: 0,
      components: { recovery: 50, feedback: 50, volume: 50, streak: 0 },
    };
  }
  const now = Date.now();
  const dayMs = 86400000;
  const last = recent[recent.length - 1];
  const hoursSinceLast = (now - last.date) / (1000 * 60 * 60);

  // Recovery score
  let recovery = 0;
  if (hoursSinceLast < 12) recovery = 30;
  else if (hoursSinceLast < 24) recovery = 55;
  else if (hoursSinceLast < 48) recovery = 85;
  else if (hoursSinceLast < 72) recovery = 75;
  else recovery = 60;

  // Feedback score (last 5)
  const last5 = recent.slice(-5);
  let fbSum = 0;
  let fbCount = 0;
  for (const s of last5) {
    if (s.feedback === "just_right") { fbSum += 80; fbCount++; }
    else if (s.feedback === "too_easy") { fbSum += 90; fbCount++; }
    else if (s.feedback === "too_hard") { fbSum += 40; fbCount++; }
  }
  const feedback = fbCount === 0 ? 70 : fbSum / fbCount;

  // Volume vs target (sessions in last 7 days)
  const target = trainingDays === "2" ? 2 : trainingDays === "3" ? 3 : 4;
  const last7 = recent.filter((s) => now - s.date < 7 * dayMs).length;
  const ratio = Math.min(1.2, last7 / target);
  const volume = Math.round(50 + ratio * 35);

  // Streak (consecutive calendar days with a session, capped at 30)
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const start = todayMidnight.getTime() - i * dayMs;
    const end = start + dayMs;
    if (recent.some((s) => s.date >= start && s.date < end)) streak++;
    else if (i > 0) break;
  }

  const score = Math.max(
    30,
    Math.min(99, Math.round(recovery * 0.4 + feedback * 0.3 + volume * 0.2 + Math.min(streak, 14) * 0.7)),
  );

  let status: string;
  let statusColor: string;
  if (score >= 85) { status = "PRIME BUT NOT PEAKED"; statusColor = "#9B1D20"; }
  else if (score >= 70) { status = "PUSH HARD TODAY"; statusColor = "#9B1D20"; }
  else if (score >= 55) { status = "STEADY PROGRESS"; statusColor = "#9B1D20"; }
  else { status = "RECOVER TODAY"; statusColor = "#888888"; }

  // Naive delta = +/- swing based on how far from 70 baseline
  const delta = score - 70;

  return {
    score,
    status,
    statusColor,
    delta,
    components: {
      recovery: Math.round(recovery),
      feedback: Math.round(feedback),
      volume,
      streak,
    },
  };
}

// ─── Performance arc ────────────────────────────────────────────────────────

export interface PerfAxis { value: number; trend: "up" | "flat" | "down"; }
export interface PerformanceArcResult {
  power: PerfAxis;
  engine: PerfAxis;
  recovery: PerfAxis;
  consistency: PerfAxis;
  mobility: PerfAxis;
}

function trendFor(recent: number, prior: number): PerfAxis["trend"] {
  if (recent > prior + 5) return "up";
  if (recent < prior - 5) return "down";
  return "flat";
}

export function calculatePerformanceArc(
  recent: RecentSession[],
  performance: PerformanceRow[],
): PerformanceArcResult {
  const dayMs = 86400000;
  const now = Date.now();
  const last30 = recent.filter((s) => now - s.date < 30 * dayMs);
  const prev30 = recent.filter((s) => {
    const age = now - s.date;
    return age >= 30 * dayMs && age < 60 * dayMs;
  });

  const compoundCount = performance.reduce((s, p) => s + (p.bestReps > 0 ? 1 : 0), 0);
  const power = Math.min(100, 40 + compoundCount * 4);

  const cardioRecent = last30.filter((s) =>
    s.exerciseIds.some((id) => id.startsWith("c"))
  ).length;
  const engine = Math.min(100, 40 + cardioRecent * 6);

  const goodFb = last30.filter((s) => s.feedback === "just_right" || s.feedback === "too_easy").length;
  const recovery = Math.min(100, 40 + goodFb * 5);

  const consistency = Math.min(100, 35 + last30.length * 4);

  const mobility = Math.min(100, 40 + Math.min(15, performance.length) * 2);

  const prevConsistency = Math.min(100, 35 + prev30.length * 4);
  const prevPower = Math.max(20, power - 4);
  const prevEngine = Math.max(20, engine - 4);

  return {
    power: { value: Math.round(power), trend: trendFor(power, prevPower) },
    engine: { value: Math.round(engine), trend: trendFor(engine, prevEngine) },
    recovery: { value: Math.round(recovery), trend: "flat" },
    consistency: { value: Math.round(consistency), trend: trendFor(consistency, prevConsistency) },
    mobility: { value: Math.round(mobility), trend: "flat" },
  };
}

// ─── Substitution ───────────────────────────────────────────────────────────

export function findSubstitute(
  exerciseId: string,
  ctx: UserContext,
  excludeIds: string[] = [],
): ExerciseDef | undefined {
  return findSubstitutes(exerciseId, ctx, excludeIds, 1)[0];
}

// Returns up to `limit` ranked alternatives suitable to swap in for
// `exerciseId`. Same scoring as findSubstitute but exposes more options for
// the in-workout swap sheet.
export function findSubstitutes(
  exerciseId: string,
  ctx: UserContext,
  excludeIds: string[] = [],
  limit = 3,
): ExerciseDef[] {
  const original = getExercise(exerciseId);
  if (!original) return [];
  const candidates = EXERCISES.filter((e) => {
    if (e.id === exerciseId) return false;
    if (excludeIds.includes(e.id)) return false;
    if (e.pattern !== original.pattern) return false;
    if (Math.abs(e.difficulty - original.difficulty) > 1) return false;
    return e.equipment.some((eq) => eq === "bodyweight" || ctx.equipment.includes(eq));
  });
  if (candidates.length === 0) return [];
  const ranked = candidates
    .map((c) => ({ c, score: varietyScore(c, ctx.recentSessions) + (c.difficulty - original.difficulty) ** 2 }))
    .sort((a, b) => a.score - b.score);
  return ranked.slice(0, Math.max(1, limit)).map((r) => r.c);
}

// ─── Onboarding mappers (server-authoritative) ──────────────────────────────

export function mapConsistencyToLevel(c: "starting" | "some_weeks" | "consistent"): LevelType {
  if (c === "starting") return "beginner";
  if (c === "consistent") return "advanced";
  return "intermediate";
}

export function mapPrimaryGoalToGoal(g: "strength" | "fat_loss" | "endurance" | "wellness"): GoalType {
  if (g === "strength") return "strength";
  if (g === "fat_loss") return "cardio";
  if (g === "endurance") return "cardio";
  return "hybrid";
}

export function mapEquipmentLevelToEquipment(e: "bodyweight" | "basic" | "full_gym"): EquipmentType[] {
  if (e === "bodyweight") return ["bodyweight"];
  if (e === "basic") return ["bodyweight", "dumbbells", "bands"];
  return ["bodyweight", "dumbbells", "kettlebell", "pullupbar", "box", "bands"];
}

export function assignTier(
  consistency: "starting" | "some_weeks" | "consistent",
  trainingDays: "2" | "3" | "4plus",
  primaryGoal: "strength" | "fat_loss" | "endurance" | "wellness",
  equipmentLevel: "bodyweight" | "basic" | "full_gym",
): "RECRUIT" | "WARRIOR" | "GLADIATOR" | "CHAMPION" {
  if (consistency === "consistent" && trainingDays === "4plus" && equipmentLevel === "full_gym") {
    return "CHAMPION";
  }
  if (consistency === "consistent" && (trainingDays === "3" || trainingDays === "4plus") && (primaryGoal === "strength" || primaryGoal === "endurance")) {
    return "GLADIATOR";
  }
  if (consistency === "some_weeks" || trainingDays === "2") return "WARRIOR";
  return "RECRUIT";
}

export function buildPlanSummary(
  trainingDays: "2" | "3" | "4plus",
  sessionDuration: "10-15" | "20-30" | "30+",
  primaryGoal: "strength" | "fat_loss" | "endurance" | "wellness",
  equipmentLevel: "bodyweight" | "basic" | "full_gym",
): { summary: string; focus: string; coachSignOff: string } {
  const daysLabel = trainingDays === "2" ? "2x" : trainingDays === "3" ? "3x" : "4x";
  const dur = sessionDuration === "10-15" ? "15 min" : sessionDuration === "20-30" ? "25 min" : "35 min";
  const equipLabel = equipmentLevel === "bodyweight" ? "Bodyweight" : equipmentLevel === "basic" ? "Dumbbells + Bands" : "Full Home Gym";
  const focusMap = {
    strength: "Strength & Hypertrophy — compounds, progressive overload",
    fat_loss: "Metabolic Conditioning — circuits, minimal rest",
    endurance: "Engine Building — intervals + steady-state",
    wellness: "All-Round Foundations — move better, feel better",
  } as const;
  return {
    summary: `${daysLabel} per week · ${dur} · ${equipLabel}`,
    focus: focusMap[primaryGoal],
    coachSignOff: "I'll meet you in the arena — Coach L",
  };
}
