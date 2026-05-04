import { Router, type IRouter } from "express";
import { and, desc, eq, gte } from "drizzle-orm";
import { calculateReadiness, calculatePerformanceArc } from "@workspace/coach-engine";
import { db, sessions } from "@workspace/db";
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

router.get("/readiness/history", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }

    const trainingDays = (profile.trainingDays ?? "3") as "2" | "3" | "4plus";

    // Load enough historical sessions to compute 7 meaningful snapshots.
    // 30 days covers >4 weeks of workouts for any training-days configuration.
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const rows = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, "completed"),
          gte(sessions.completedAt, cutoff),
        ),
      )
      .orderBy(desc(sessions.completedAt))
      .limit(60);

    // Build lightweight RecentSession objects from DB rows
    const allSessions = rows
      .filter((s) => s.completedAt !== null)
      .map((s) => ({
        date: s.completedAt!.getTime(),
        feedback: s.feedback ?? null,
        rpe: s.rpe ?? null,
        durationSeconds: s.durationSeconds ?? null,
        exerciseIds: [] as string[],
      }))
      .sort((a, b) => a.date - b.date);

    // For each of the 7 days (6 days ago → today), compute what readiness
    // would have been by slicing sessions to those completed up to that midnight.
    const scores: number[] = [];
    const now = new Date();
    const todayMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    for (let i = 6; i >= 0; i--) {
      const dayEnd = new Date(todayMidnight.getTime() - i * 86400000 + 86400000);
      const slice = allSessions
        .filter((s) => s.date < dayEnd.getTime())
        .slice(-10);
      const result = calculateReadiness(slice, trainingDays);
      scores.push(result.score);
    }

    res.json({ scores });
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
