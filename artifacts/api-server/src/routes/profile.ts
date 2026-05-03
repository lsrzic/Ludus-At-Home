import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, profiles, users } from "@workspace/db";
import {
  assignTier,
  buildPlanSummary,
  mapConsistencyToLevel,
  mapEquipmentLevelToEquipment,
  mapPrimaryGoalToGoal,
} from "@workspace/coach-engine";
import { requireAuth } from "../middlewares/auth";
import { generatePlanSummary } from "@workspace/coach-ai";
import { loadProfile } from "../lib/userContext";

const router: IRouter = Router();

router.use(requireAuth);

const onboardingSchema = z.object({
  name: z.string().min(1).max(60),
  consistency: z.enum(["starting", "some_weeks", "consistent"]),
  primaryGoal: z.enum(["strength", "fat_loss", "endurance", "wellness"]),
  equipmentLevel: z.enum(["bodyweight", "basic", "full_gym"]),
  trainingDays: z.enum(["2", "3", "4plus"]),
  sessionDuration: z.enum(["10-15", "20-30", "30+"]),
});

function profileToResponse(p: typeof profiles.$inferSelect) {
  return {
    name: p.name,
    level: p.level,
    goal: p.goal,
    equipment: p.equipment,
    tier: p.tier,
    trainingDays: p.trainingDays,
    sessionDuration: p.sessionDuration,
    primaryGoal: p.primaryGoal,
    planSummary: p.planSummary,
    planFocus: p.planFocus,
    coachSignOff: p.coachSignOff,
    onboardingComplete: p.onboardingComplete,
    role: (p.role === "coach" ? "coach" : "member") as "member" | "coach",
  };
}

router.post("/onboarding", async (req, res, next) => {
  try {
    const input = onboardingSchema.parse(req.body);
    const userId = req.user!.id;
    const level = mapConsistencyToLevel(input.consistency);
    const goal = mapPrimaryGoalToGoal(input.primaryGoal);
    const equipment = mapEquipmentLevelToEquipment(input.equipmentLevel);
    const tier = assignTier(input.consistency, input.trainingDays, input.primaryGoal, input.equipmentLevel);
    const plan = buildPlanSummary(input.trainingDays, input.sessionDuration, input.primaryGoal, input.equipmentLevel);

    const ai = await generatePlanSummary({
      name: input.name,
      primaryGoal: input.primaryGoal,
      trainingDays: input.trainingDays,
      sessionDuration: input.sessionDuration,
      equipmentLevel: input.equipmentLevel,
      tier,
    });

    const values = {
      userId,
      name: input.name,
      level,
      goal,
      equipment,
      tier,
      trainingDays: input.trainingDays,
      sessionDuration: input.sessionDuration,
      primaryGoal: input.primaryGoal,
      consistency: input.consistency,
      planSummary: plan.summary,
      planFocus: plan.focus,
      coachSignOff: ai.text || plan.coachSignOff,
      onboardingComplete: true,
      updatedAt: new Date(),
    };

    const [saved] = await db
      .insert(profiles)
      .values(values)
      .onConflictDoUpdate({ target: profiles.userId, set: values })
      .returning();

    req.log.info({ userId, tier, level }, "onboarding saved");
    res.json(profileToResponse(saved));
  } catch (err) {
    next(err);
  }
});

router.delete("/account", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    // Cascade delete via FK constraints handles profiles, sessions,
    // session_exercises (via session), exercise_performance, feedback_events,
    // weekly_plans, conversations + messages.
    await db.delete(users).where(eq(users.id, userId));
    req.log.info({ userId }, "account deleted");
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.get("/profile", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const profile = await loadProfile(userId);
    if (!profile) {
      res.status(404).json({ error: "no_profile" });
      return;
    }
    res.json(profileToResponse(profile));
  } catch (err) {
    next(err);
  }
});

export default router;
