import { Router, type IRouter } from "express";
import { and, asc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db, exercises, subscriptions, type Exercise } from "@workspace/db";
import { isActiveStatus } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { loadProfile } from "../lib/userContext";
import { seedSystemExercises } from "../lib/exercisesSeed";

const router: IRouter = Router();

router.use(requireAuth);

const CLUBBA_TAGS = ["crawl", "lower", "upper", "back", "burpees", "abs"] as const;
const EQUIPMENT = ["bodyweight", "dumbbells", "kettlebell", "bands", "pullupbar", "box", "jumprope"] as const;
const PATTERNS = ["push", "pull", "squat", "hinge", "core", "carry", "locomotion", "jump", "full_body"] as const;
const CATEGORIES = ["cardio", "strength", "hybrid"] as const;

const repsSchema = z.object({
  beginner: z.string().min(1).max(40),
  intermediate: z.string().min(1).max(40),
  advanced: z.string().min(1).max(40),
});

const exerciseInputSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.enum(CATEGORIES),
  pattern: z.enum(PATTERNS),
  equipment: z.array(z.enum(EQUIPMENT)).min(1).max(7),
  difficulty: z.number().int().min(1).max(3),
  isCompound: z.boolean(),
  reps: repsSchema,
  imageUrl: z.string().url().nullable().optional(),
  scaler: z.string().max(120).nullable().optional(),
  clubbaTags: z.array(z.enum(CLUBBA_TAGS)).min(1).max(6),
  cues: z.array(z.string().max(160)).max(20).optional().default([]),
  regressions: z.array(z.string().max(160)).max(20).optional().default([]),
  alternatives: z.array(z.string().max(40)).max(20).optional().default([]),
});

type ExerciseInput = z.infer<typeof exerciseInputSchema>;

async function isProUser(userId: string): Promise<boolean> {
  const rows = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);
  return isActiveStatus(rows[0]?.status);
}

async function isCoach(userId: string): Promise<boolean> {
  const profile = await loadProfile(userId);
  return profile?.role === "coach";
}

function toResponse(row: Exercise, viewerUserId: string) {
  const canEdit = !row.isSystem && row.createdBy === viewerUserId;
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
    canEdit,
    createdBy: row.createdBy ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const listQuerySchema = z.object({
  clubba: z.enum(CLUBBA_TAGS).optional(),
  equipment: z.enum(EQUIPMENT).optional(),
  difficulty: z.coerce.number().int().min(1).max(3).optional(),
  category: z.enum(CATEGORIES).optional(),
  search: z.string().min(1).max(80).optional(),
});

router.get("/exercises", async (req, res, next) => {
  try {
    await seedSystemExercises();
    const userId = req.user!.id;
    const q = listQuerySchema.parse(req.query);

    const conditions = [
      // Show all system rows + only this user's own rows.
      or(eq(exercises.isSystem, true), eq(exercises.createdBy, userId))!,
    ];
    if (q.clubba) conditions.push(sql`${exercises.clubbaTags} @> ARRAY[${q.clubba}]::text[]`);
    if (q.equipment) conditions.push(sql`${exercises.equipment} @> ARRAY[${q.equipment}]::text[]`);
    if (q.difficulty) conditions.push(eq(exercises.difficulty, q.difficulty));
    if (q.category) conditions.push(eq(exercises.category, q.category));
    if (q.search) conditions.push(ilike(exercises.name, `%${q.search}%`));

    const rows = await db
      .select()
      .from(exercises)
      .where(and(...conditions))
      .orderBy(asc(exercises.category), asc(exercises.name));

    res.json({ exercises: rows.map((r) => toResponse(r, userId)) });
  } catch (err) {
    next(err);
  }
});

router.get("/exercises/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const rows = await db
      .select()
      .from(exercises)
      .where(eq(exercises.id, req.params.id))
      .limit(1);
    const row = rows[0];
    if (!row) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    if (!row.isSystem && row.createdBy !== userId) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json(toResponse(row, userId));
  } catch (err) {
    next(err);
  }
});

function newUserExerciseId(userId: string): string {
  // Short non-colliding id for user rows; system ids are short alphanums (c1, s2, lm5…).
  const rand = Math.random().toString(36).slice(2, 10);
  return `u_${userId.slice(0, 8)}_${Date.now().toString(36)}_${rand}`;
}

function applyCoachGate(input: ExerciseInput, viewerIsCoach: boolean): ExerciseInput {
  if (viewerIsCoach) return input;
  // Members can write basic fields; coach-only fields (cues, regressions,
  // alternatives) are dropped so non-coaches can never set them.
  return { ...input, cues: [], regressions: [], alternatives: [] };
}

router.post("/exercises", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    if (!(await isProUser(userId))) {
      res.status(402).json({ error: "pro_required" });
      return;
    }
    const viewerIsCoach = await isCoach(userId);
    const input = applyCoachGate(exerciseInputSchema.parse(req.body), viewerIsCoach);
    const id = newUserExerciseId(userId);
    const [saved] = await db
      .insert(exercises)
      .values({
        id,
        name: input.name,
        category: input.category,
        pattern: input.pattern,
        equipment: input.equipment as string[],
        difficulty: input.difficulty,
        isCompound: input.isCompound,
        reps: input.reps,
        imageUrl: input.imageUrl ?? null,
        scaler: input.scaler ?? null,
        clubbaTags: input.clubbaTags as string[],
        cues: input.cues,
        regressions: input.regressions,
        alternatives: input.alternatives,
        createdBy: userId,
        isSystem: false,
      })
      .returning();
    res.json(toResponse(saved, userId));
  } catch (err) {
    next(err);
  }
});

router.patch("/exercises/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    if (!(await isProUser(userId))) {
      res.status(402).json({ error: "pro_required" });
      return;
    }
    const viewerIsCoach = await isCoach(userId);
    const existing = (
      await db.select().from(exercises).where(eq(exercises.id, req.params.id)).limit(1)
    )[0];
    if (!existing) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    if (existing.isSystem) {
      res.status(403).json({ error: "system_exercises_are_read_only" });
      return;
    }
    if (existing.createdBy !== userId) {
      res.status(403).json({ error: "not_owner" });
      return;
    }
    const input = applyCoachGate(exerciseInputSchema.parse(req.body), viewerIsCoach);
    const [saved] = await db
      .update(exercises)
      .set({
        name: input.name,
        category: input.category,
        pattern: input.pattern,
        equipment: input.equipment as string[],
        difficulty: input.difficulty,
        isCompound: input.isCompound,
        reps: input.reps,
        imageUrl: input.imageUrl ?? null,
        scaler: input.scaler ?? null,
        clubbaTags: input.clubbaTags as string[],
        cues: input.cues,
        regressions: input.regressions,
        alternatives: input.alternatives,
        updatedAt: new Date(),
      })
      .where(eq(exercises.id, existing.id))
      .returning();
    res.json(toResponse(saved, userId));
  } catch (err) {
    next(err);
  }
});

router.delete("/exercises/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    if (!(await isProUser(userId))) {
      res.status(402).json({ error: "pro_required" });
      return;
    }
    const existing = (
      await db.select().from(exercises).where(eq(exercises.id, req.params.id)).limit(1)
    )[0];
    if (!existing) {
      res.status(204).end();
      return;
    }
    if (existing.isSystem) {
      res.status(403).json({ error: "system_exercises_are_read_only" });
      return;
    }
    if (existing.createdBy !== userId) {
      res.status(403).json({ error: "not_owner" });
      return;
    }
    await db.delete(exercises).where(eq(exercises.id, existing.id));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
