import { Router, type IRouter } from "express";
import { z } from "zod";
import { calculateReadiness } from "@workspace/coach-engine";
import { requireAuth } from "../middlewares/auth";
import { loadProfile, loadUserContext } from "../lib/userContext";
import {
  findOrCreateTodaySession,
  regenerateTodaySession,
  workoutToResponse,
} from "../lib/sessionStore";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/workouts/today", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }
    const ctx = await loadUserContext(userId, profile);
    const readiness = calculateReadiness(ctx.recentSessions, ctx.trainingDays);
    const { session, workout } = await findOrCreateTodaySession(userId, ctx, readiness.score, null);
    res.json(workoutToResponse(session, workout));
  } catch (err) { next(err); }
});

const generateSchema = z.object({
  focus: z.enum(["push", "pull", "lower", "full_body", "conditioning", "recovery"]).optional(),
}).optional();

router.post("/workouts/generate", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const input = generateSchema.parse(req.body);
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }
    const ctx = await loadUserContext(userId, profile);
    const readiness = calculateReadiness(ctx.recentSessions, ctx.trainingDays);
    const { session, workout } = await regenerateTodaySession(
      userId,
      ctx,
      readiness.score,
      input?.focus ?? null,
    );
    res.json(workoutToResponse(session, workout));
  } catch (err) { next(err); }
});

export default router;
