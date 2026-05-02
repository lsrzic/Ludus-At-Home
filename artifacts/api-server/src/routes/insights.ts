import { Router, type IRouter } from "express";
import { calculateReadiness, calculatePerformanceArc } from "@workspace/coach-engine";
import { requireAuth } from "../middlewares/auth";
import { loadProfile, loadUserContext } from "../lib/userContext";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/readiness", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }
    const ctx = await loadUserContext(userId, profile);
    res.json(calculateReadiness(ctx.recentSessions, ctx.trainingDays));
  } catch (err) { next(err); }
});

router.get("/performance-arc", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }
    const ctx = await loadUserContext(userId, profile);
    res.json(calculatePerformanceArc(ctx.recentSessions, ctx.performance));
  } catch (err) { next(err); }
});

export default router;
