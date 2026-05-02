import { Router, type IRouter } from "express";
import { and, between, eq } from "drizzle-orm";
import { db, sessions, weeklyPlans } from "@workspace/db";
import { buildWeekPlan } from "@workspace/coach-engine";
import { requireAuth } from "../middlewares/auth";
import { loadProfile, loadUserContext } from "../lib/userContext";
import { weekStartFor } from "../lib/sessionStore";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/plan/week", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const profile = await loadProfile(userId);
    if (!profile) { res.status(404).json({ error: "no_profile" }); return; }
    const ctx = await loadUserContext(userId, profile);
    const ws = weekStartFor(new Date());
    const wsStr = ws.toISOString().slice(0, 10);

    const existing = await db
      .select()
      .from(weeklyPlans)
      .where(and(eq(weeklyPlans.userId, userId), eq(weeklyPlans.weekStart, wsStr)))
      .limit(1);

    let days = existing[0]?.days;
    if (!days) {
      days = buildWeekPlan(ctx, ws);
      await db
        .insert(weeklyPlans)
        .values({ userId, weekStart: wsStr, days })
        .onConflictDoNothing();
    }

    const weekEnd = new Date(ws);
    weekEnd.setUTCDate(ws.getUTCDate() + 6);
    const sessionRows = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.userId, userId), between(sessions.plannedDate, wsStr, weekEnd.toISOString().slice(0, 10))));
    const byDate = new Map(sessionRows.map((s) => [s.plannedDate, s]));

    res.json({
      weekStart: wsStr,
      days: days.map((d) => {
        const s = byDate.get(d.date);
        return {
          ...d,
          sessionId: s?.id,
          completed: s?.status === "completed",
        };
      }),
    });
  } catch (err) { next(err); }
});

export default router;
