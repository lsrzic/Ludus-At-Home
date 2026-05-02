import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, coachCache } from "@workspace/db";
import { calculateReadiness } from "@workspace/coach-engine";
import { generateCoachBrief, type CoachContext } from "@workspace/coach-ai";
import { requireAuth } from "../middlewares/auth";
import { loadProfile, loadUserContext } from "../lib/userContext";

const router: IRouter = Router();

const FALLBACK_INSIGHT =
  "You're putting in the work — consistency is the foundation everything else gets built on. Keep showing up, keep the effort honest, and the results will follow.";

router.use(requireAuth);

router.post("/coach-insight", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const profile = await loadProfile(userId);
    if (!profile) {
      res.json({ insight: FALLBACK_INSIGHT });
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const key = `brief:${userId}:${today}`;
    const cached = await db
      .select()
      .from(coachCache)
      .where(eq(coachCache.key, key))
      .limit(1);
    if (cached[0]) {
      res.json({ insight: cached[0].text });
      return;
    }
    const ctx = await loadUserContext(userId, profile);
    const readiness = calculateReadiness(ctx.recentSessions, ctx.trainingDays);
    const coachCtx: CoachContext = {
      user: {
        name: profile.name,
        level: profile.level,
        goal: profile.goal,
        tier: profile.tier,
        trainingDays: profile.trainingDays,
        primaryGoal: profile.primaryGoal,
        planFocus: profile.planFocus,
      },
      readiness,
      recentSessions: ctx.recentSessions,
    };
    const result = await generateCoachBrief(coachCtx);
    await db
      .insert(coachCache)
      .values({ key, text: result.text, source: result.source })
      .onConflictDoUpdate({
        target: coachCache.key,
        set: { text: result.text, source: result.source },
      });
    res.json({ insight: result.text });
  } catch (err) {
    req.log.error({ err }, "coach-insight failed");
    next(err);
  }
});

export default router;
