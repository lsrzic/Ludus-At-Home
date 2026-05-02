import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, coachCache, sessions } from "@workspace/db";
import { calculateReadiness } from "@workspace/coach-engine";
import {
  chatWithContext,
  generateCoachBrief,
  generateDebrief,
  type CoachContext,
} from "@workspace/coach-ai";
import { requireAuth } from "../middlewares/auth";
import { loadProfile, loadUserContext } from "../lib/userContext";

const router: IRouter = Router();
router.use(requireAuth);

async function buildCoachContext(userId: string): Promise<CoachContext | null> {
  const profile = await loadProfile(userId);
  if (!profile) return null;
  const ctx = await loadUserContext(userId, profile);
  const readiness = calculateReadiness(ctx.recentSessions, ctx.trainingDays);
  return {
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
}

async function getCached(key: string) {
  const rows = await db.select().from(coachCache).where(eq(coachCache.key, key)).limit(1);
  return rows[0];
}

async function putCached(key: string, text: string, source: "ai" | "fallback") {
  await db
    .insert(coachCache)
    .values({ key, text, source })
    .onConflictDoUpdate({ target: coachCache.key, set: { text, source } });
}

router.get("/coach/brief", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const today = new Date().toISOString().slice(0, 10);
    const key = `brief:${userId}:${today}`;
    const cached = await getCached(key);
    if (cached) { res.json({ text: cached.text, source: cached.source }); return; }
    const ctx = await buildCoachContext(userId);
    if (!ctx) { res.status(404).json({ error: "no_profile" }); return; }
    const result = await generateCoachBrief(ctx);
    await putCached(key, result.text, result.source);
    res.json(result);
  } catch (err) { next(err); }
});

const debriefSchema = z.object({ sessionId: z.string().min(1).max(80) });

router.post("/coach/debrief", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { sessionId } = debriefSchema.parse(req.body);
    const key = `debrief:${userId}:${sessionId}`;
    const cached = await getCached(key);
    if (cached) { res.json({ text: cached.text, source: cached.source }); return; }
    const ctx = await buildCoachContext(userId);
    if (!ctx) { res.status(404).json({ error: "no_profile" }); return; }
    const sessionRows = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
    const s = sessionRows[0];
    if (!s || s.userId !== userId) { res.status(404).json({ error: "no_session" }); return; }
    const rounds = (s.rounds as Array<{ exercises: unknown[] }> | undefined) ?? [];
    const result = await generateDebrief({
      user: ctx.user,
      session: {
        focus: s.focus,
        totalRounds: s.totalRounds ?? 0,
        plannedRounds: rounds.length,
        totalReps: s.totalReps ?? 0,
        durationSeconds: s.durationSeconds ?? 0,
        feedback: s.feedback ?? undefined,
        rpe: s.rpe ?? undefined,
      },
    });
    await putCached(key, result.text, result.source);
    res.json(result);
  } catch (err) { next(err); }
});

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().max(4000),
  })).max(20).optional(),
});

router.post("/coach/chat", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { message, history } = chatSchema.parse(req.body);
    const ctx = await buildCoachContext(userId);
    if (!ctx) { res.status(404).json({ error: "no_profile" }); return; }
    const result = await chatWithContext(message, history ?? [], ctx);
    res.json({ reply: result.text, source: result.source });
  } catch (err) { next(err); }
});

export default router;
