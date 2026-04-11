import { WorkoutHistoryEntry } from '@/context/UserContext';

export function calculate30DayActivity(history: WorkoutHistoryEntry[]): boolean[] {
  const dayMs = 86400000;
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const result: boolean[] = [];
  for (let i = 29; i >= 0; i--) {
    const dayStart = todayMidnight - i * dayMs;
    const dayEnd = dayStart + dayMs;
    const trained = history.some(h => h.completed && h.date >= dayStart && h.date < dayEnd);
    result.push(trained);
  }
  return result;
}

function getCalendarDayStart(offsetDays: number): number {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return midnight - offsetDays * 86400000;
}

export function calculateLongestStreak(history: WorkoutHistoryEntry[]): number {
  if (history.length === 0) return 0;
  const completed = history.filter(h => h.completed);
  if (completed.length === 0) return 0;

  const earliest = Math.min(...completed.map(h => h.date));
  const todayStart = getCalendarDayStart(0);
  const totalDays = Math.ceil((todayStart - earliest) / 86400000) + 1;
  const windowDays = Math.min(totalDays, 365);

  let longest = 0;
  let current = 0;
  for (let i = windowDays - 1; i >= 0; i--) {
    const dayStart = getCalendarDayStart(i);
    const dayEnd = dayStart + 86400000;
    const trained = completed.some(h => h.date >= dayStart && h.date < dayEnd);
    if (trained) {
      current++;
      if (current > longest) longest = current;
    } else {
      current = 0;
    }
  }
  return longest;
}

export function calculateCurrentStreak(history: WorkoutHistoryEntry[]): number {
  let count = 0;
  for (let i = 0; i < 365; i++) {
    const dayStart = getCalendarDayStart(i);
    const dayEnd = dayStart + 86400000;
    const hasWorkout = history.some(h => h.completed && h.date >= dayStart && h.date < dayEnd);
    if (hasWorkout) count++;
    else if (i > 0) break;
  }
  return count;
}

export interface ReadinessResult {
  score: number;
  status: string;
  statusColor: string;
  delta: number;
}

export function calculateReadiness(history: WorkoutHistoryEntry[]): ReadinessResult {
  if (history.length === 0) {
    return { score: 72, status: 'READY TO BEGIN', statusColor: '#9B1D20', delta: 0 };
  }

  const now = Date.now();
  const dayMs = 1000 * 60 * 60 * 24;

  const last = history[history.length - 1];
  const hoursSinceLast = (now - last.date) / (1000 * 60 * 60);

  const recentDays = history.filter(h => now - h.date < 7 * dayMs);
  const completionRate = recentDays.filter(h => h.completed).length / Math.max(recentDays.length, 1);
  const feedbackScore = history.slice(-5).reduce((sum, h) => {
    if (h.feedback === 'just_right') return sum + 2;
    if (h.feedback === 'too_easy') return sum + 3;
    if (h.feedback === 'too_hard') return sum + 0;
    return sum + 2;
  }, 0) / Math.max(history.slice(-5).length * 3, 1);

  let score = 65;
  score += completionRate * 20;
  score += feedbackScore * 15;

  if (hoursSinceLast < 12) score -= 15;
  else if (hoursSinceLast < 24) score -= 5;
  else if (hoursSinceLast > 72) score -= 10;
  else score += 5;

  score = Math.max(30, Math.min(99, Math.round(score)));

  const yesterday = history.filter(h => {
    const h2 = { ...h, date: h.date - dayMs };
    return h2.date > now - 2 * dayMs && h2.date < now - dayMs;
  });
  const yesterdayScore = yesterday.length > 0 ? calculateReadiness(history.slice(0, -1)).score : score;
  const delta = score - yesterdayScore;

  let status: string;
  let statusColor: string;
  if (score >= 85) { status = 'PRIME BUT NOT PEAKED'; statusColor = '#9B1D20'; }
  else if (score >= 70) { status = 'PUSH HARD TODAY'; statusColor = '#9B1D20'; }
  else if (score >= 55) { status = 'STEADY PROGRESS'; statusColor = '#9B1D20'; }
  else { status = 'RECOVER TODAY'; statusColor = '#888888'; }

  return { score, status, statusColor, delta };
}

export function calculatePerformanceArc(history: WorkoutHistoryEntry[]) {
  const base = 50;
  const count = history.length;
  const completed = history.filter(h => h.completed).length;

  const consistency = Math.min(100, base + completed * 4);
  const power = Math.min(100, base + count * 3);
  const engine = Math.min(100, base + history.filter(h => h.goal === 'cardio').length * 5);
  const recovery = Math.min(100, base + history.filter(h => (h.feedback === 'just_right' || h.feedback === 'too_easy')).length * 3);
  const mobility = Math.min(100, Math.max(40, base + (count > 5 ? 15 : 0)));

  return { power, engine, recovery, consistency, mobility };
}
