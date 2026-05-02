import type { ReadinessResult, GeneratedSession, RecentSession } from "@workspace/coach-engine";

export interface CoachUserSummary {
  name: string;
  level: string;
  goal: string;
  tier: string;
  trainingDays: string;
  primaryGoal: string;
  planFocus: string;
}

export interface CoachContext {
  user: CoachUserSummary;
  readiness: ReadinessResult;
  recentSessions: RecentSession[];
  weekFocus?: string;
}

export interface AiResult {
  text: string;
  source: "ai" | "fallback";
}

const SYSTEM_PROMPT = `You are Coach L — a direct, warm, no-BS fitness coach.
Voice rules:
- Never generic. Reference the athlete's actual recent activity, feedback, or readiness.
- 2-3 sentences max unless asked.
- Earned praise only. Acknowledge effort that was actually put in.
- Plain English, lowercase punctuation, no emojis, no exclamation overload.`;

function isAiEnabled(): boolean {
  if (process.env.COACH_AI_ENABLED === "false") return false;
  return Boolean(
    process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL &&
    process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  );
}

async function callClaude(prompt: string, maxTokens = 256): Promise<string | null> {
  try {
    const { anthropic } = await import("@workspace/integrations-anthropic-ai");
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: maxTokens,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: prompt }],
    });
    const block = message.content[0];
    return block && block.type === "text" ? block.text.trim() : null;
  } catch {
    return null;
  }
}

function summarizeRecent(sessions: RecentSession[]): string {
  if (sessions.length === 0) return "no sessions yet";
  const last = sessions[sessions.length - 1];
  const ageHours = Math.round((Date.now() - last.date) / 3_600_000);
  const fbList = sessions.slice(-5).map((s) => s.feedback ?? "—").join("/");
  return `last session ${ageHours}h ago, recent feedback: ${fbList}`;
}

export async function generateCoachBrief(ctx: CoachContext): Promise<AiResult> {
  const fallback = `${ctx.readiness.status.toLowerCase()}. score ${ctx.readiness.score}. focus today: ${ctx.user.planFocus}.`;
  if (!isAiEnabled()) return { text: fallback, source: "fallback" };
  const prompt = `Write a 2-sentence morning brief for the home screen.
Athlete: ${ctx.user.name}, ${ctx.user.tier}, level ${ctx.user.level}, goal ${ctx.user.primaryGoal}.
Plan focus: ${ctx.user.planFocus}.
Readiness: ${ctx.readiness.score}/100 — ${ctx.readiness.status}.
Recent: ${summarizeRecent(ctx.recentSessions)}.
${ctx.weekFocus ? `Today's focus: ${ctx.weekFocus}.` : ""}
Reply with the brief only.`;
  const text = await callClaude(prompt, 200);
  return text ? { text, source: "ai" } : { text: fallback, source: "fallback" };
}

export interface DebriefContext {
  user: CoachUserSummary;
  session: {
    focus: string;
    totalRounds: number;
    plannedRounds: number;
    totalReps: number;
    durationSeconds: number;
    feedback?: string;
    rpe?: number;
  };
}

export async function generateDebrief(ctx: DebriefContext): Promise<AiResult> {
  const mins = Math.round(ctx.session.durationSeconds / 60);
  const fallback =
    ctx.session.totalRounds >= ctx.session.plannedRounds
      ? `${ctx.session.totalRounds} rounds, ${ctx.session.totalReps} reps in ${mins} min. that's the kind of work that compounds.`
      : `${ctx.session.totalRounds} of ${ctx.session.plannedRounds} rounds, still in the work. show up again tomorrow.`;
  if (!isAiEnabled()) return { text: fallback, source: "fallback" };
  const prompt = `Write a 2-sentence debrief for ${ctx.user.name} after a session.
Focus: ${ctx.session.focus}. Completed ${ctx.session.totalRounds}/${ctx.session.plannedRounds} rounds, ${ctx.session.totalReps} reps in ${mins} min.
Feedback: ${ctx.session.feedback ?? "n/a"}, RPE ${ctx.session.rpe ?? "n/a"}.
Be specific. Reply with the debrief only.`;
  const text = await callClaude(prompt, 200);
  return text ? { text, source: "ai" } : { text: fallback, source: "fallback" };
}

export interface PlanSummaryContext {
  name: string;
  primaryGoal: string;
  trainingDays: string;
  sessionDuration: string;
  equipmentLevel: string;
  tier: string;
}

export async function generatePlanSummary(ctx: PlanSummaryContext): Promise<AiResult> {
  const fallback = `${ctx.name}, your plan is locked. ${ctx.trainingDays} sessions a week, ${ctx.sessionDuration} each. let's go.`;
  if (!isAiEnabled()) return { text: fallback, source: "fallback" };
  const prompt = `Write a 2-sentence plan-ready sign-off for ${ctx.name}.
Tier: ${ctx.tier}. Goal: ${ctx.primaryGoal}. ${ctx.trainingDays} days/week, ${ctx.sessionDuration}-min sessions, ${ctx.equipmentLevel} equipment.
Address them by name. Reply with the sign-off only.`;
  const text = await callClaude(prompt, 200);
  return text ? { text, source: "ai" } : { text: fallback, source: "fallback" };
}

export async function chatWithContext(
  message: string,
  history: { role: "user" | "assistant"; content: string }[],
  ctx: CoachContext,
): Promise<AiResult> {
  const fallback = "you're putting in the work. keep showing up.";
  if (!isAiEnabled()) return { text: fallback, source: "fallback" };
  try {
    const { anthropic } = await import("@workspace/integrations-anthropic-ai");
    const ctxBlock = `Athlete context:
- Name: ${ctx.user.name}, ${ctx.user.tier}, level ${ctx.user.level}, goal ${ctx.user.primaryGoal}
- Plan focus: ${ctx.user.planFocus}
- Readiness today: ${ctx.readiness.score}/100 (${ctx.readiness.status})
- Recent: ${summarizeRecent(ctx.recentSessions)}`;
    const messages: { role: "user" | "assistant"; content: string }[] = [
      ...history.slice(-8),
      { role: "user", content: `${ctxBlock}\n\nAthlete asks: ${message}` },
    ];
    const reply = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 400,
      system: SYSTEM_PROMPT,
      messages,
    });
    const block = reply.content[0];
    const text = block && block.type === "text" ? block.text.trim() : null;
    return text ? { text, source: "ai" } : { text: fallback, source: "fallback" };
  } catch {
    return { text: fallback, source: "fallback" };
  }
}
