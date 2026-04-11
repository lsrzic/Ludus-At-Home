import { Router } from "express";

const router = Router();

const FALLBACK_INSIGHT =
  "You're putting in the work — consistency is the foundation everything else gets built on. Keep showing up, keep the effort honest, and the results will follow.";

const MAX_SESSIONS = 30;
const MAX_GOAL_LENGTH = 100;
const VALID_FEEDBACK = new Set(["too_hard", "just_right", "too_easy"]);

interface SessionInput {
  date: number;
  totalReps: number;
  durationSeconds: number;
  goal: string;
  feedback?: string;
}

function validateSessions(raw: unknown): SessionInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, MAX_SESSIONS)
    .filter((s): s is SessionInput => {
      if (typeof s !== "object" || s === null) return false;
      const { date, totalReps, durationSeconds } = s as Record<string, unknown>;
      return (
        typeof date === "number" &&
        typeof totalReps === "number" &&
        typeof durationSeconds === "number" &&
        totalReps >= 0 &&
        totalReps <= 10000 &&
        durationSeconds >= 0 &&
        durationSeconds <= 86400
      );
    })
    .map((s) => ({
      date: Math.round(s.date),
      totalReps: Math.round(s.totalReps),
      durationSeconds: Math.round(s.durationSeconds),
      goal: typeof s.goal === "string" ? s.goal.slice(0, 50) : "",
      feedback: typeof s.feedback === "string" && VALID_FEEDBACK.has(s.feedback)
        ? s.feedback
        : undefined,
    }));
}

async function getInsight(
  sessions: SessionInput[],
  streak: number,
  goal: string
): Promise<string> {
  if (!process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL || !process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY) {
    return FALLBACK_INSIGHT;
  }

  const { anthropic } = await import("@workspace/integrations-anthropic-ai");

  const recentSessions = sessions.slice(-10);
  const totalReps = recentSessions.reduce((s, h) => s + h.totalReps, 0);
  const avgDuration =
    recentSessions.length > 0
      ? Math.round(
          recentSessions.reduce((s, h) => s + h.durationSeconds, 0) /
            recentSessions.length /
            60
        )
      : 0;
  const feedbackSummary = recentSessions
    .filter((s) => s.feedback)
    .map((s) => s.feedback)
    .join(", ");

  const prompt = `You are Coach L — a direct, warm fitness coach who gives earned praise. Write a 2–3 sentence personalised debrief for this athlete. Be specific to their data, not generic.

Athlete data:
- Current streak: ${streak} day${streak !== 1 ? "s" : ""}
- Sessions in last 30 days: ${sessions.length}
- Total reps (recent 10 sessions): ${totalReps}
- Avg session duration (recent): ${avgDuration} min
- Recent feedback ratings: ${feedbackSummary || "no feedback yet"}
- Primary goal: ${goal || "general fitness"}

Tone: direct, warm, honest. Give earned praise if warranted. Acknowledge the streak and volume if notable. Keep it under 60 words.`;

  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 256,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text.trim() : FALLBACK_INSIGHT;
}

router.post("/coach-insight", async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;

    const rawStreak = typeof body.streak === "number" ? body.streak : 0;
    const streak = Math.max(0, Math.min(3650, Math.round(rawStreak)));

    const rawGoal = typeof body.goal === "string" ? body.goal : "";
    const goal = rawGoal.slice(0, MAX_GOAL_LENGTH);

    const sessions = validateSessions(body.sessions);

    const insight = await getInsight(sessions, streak, goal);
    res.json({ insight });
  } catch {
    res.json({ insight: FALLBACK_INSIGHT });
  }
});

export default router;
