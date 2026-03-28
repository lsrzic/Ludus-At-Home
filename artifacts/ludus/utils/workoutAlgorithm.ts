import { EXERCISES, Exercise, EquipmentType, LevelType, GoalType, CategoryType } from '@/constants/exercises';

export type SessionLength = 'express' | 'standard' | 'endurance';

export interface WorkoutRound {
  roundNumber: number;
  exercises: Exercise[];
}

export interface GeneratedWorkout {
  name: string;
  rounds: WorkoutRound[];
  sessionLength: SessionLength;
  level: LevelType;
  goal: GoalType;
  workSeconds: number;
  restSeconds: number;
}

const WORKOUT_NAMES = [
  'Arena Breaker', 'Iron Tide', 'Forge & Fire', 'The Gladiator', 'Iron Crucible',
  'Shield Wall', 'Colosseum', 'Titan Protocol', 'War Machine', 'Iron Storm',
  'Spartan Code', 'Roman Fire', 'Battle Forged', 'Iron Will', 'The Arena',
  'Blood & Iron', 'Stone & Steel', 'Forge Protocol', 'Warrior Path', 'Iron Domain',
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function filterExercises(
  equipment: EquipmentType[],
  level: LevelType,
  category?: CategoryType
): Exercise[] {
  const maxDiff = level === 'beginner' ? 1 : level === 'intermediate' ? 2 : 3;
  return EXERCISES.filter(e => {
    const hasEquip = e.equipment.some(eq => eq === 'bodyweight' || equipment.includes(eq));
    const inDiff = e.difficulty <= maxDiff;
    const inCat = !category || e.category === category;
    return hasEquip && inDiff && inCat;
  });
}

function selectRoundExercises(
  pool: Exercise[],
  usedInRound: Set<string>,
  prevRound: Exercise[],
  goal: GoalType,
  level: LevelType
): Exercise[] {
  const count = level === 'beginner' ? 3 : level === 'intermediate' ? 4 : 5;

  const available = shuffle(pool).filter(e => !usedInRound.has(e.id));
  const selected: Exercise[] = [];

  const cardioTarget = goal === 'cardio' ? 0.6 : goal === 'strength' ? 0.2 : 0.4;
  const strengthTarget = goal === 'strength' ? 0.6 : goal === 'cardio' ? 0.2 : 0.4;

  const compounds = available.filter(e => e.isCompound && !prevRound.find(p => p.id === e.id));
  if (compounds.length > 0) selected.push(compounds[0]);

  const remaining = available.filter(e => !selected.find(s => s.id === e.id));
  let cardioCount = Math.round(count * cardioTarget);
  let strengthCount = Math.round(count * strengthTarget);
  let hybridCount = count - cardioCount - strengthCount;

  for (const e of remaining) {
    if (selected.length >= count) break;
    if (e.category === 'cardio' && cardioCount > 0) {
      selected.push(e);
      cardioCount--;
    } else if (e.category === 'strength' && strengthCount > 0) {
      selected.push(e);
      strengthCount--;
    } else if (e.category === 'hybrid' && hybridCount > 0) {
      selected.push(e);
      hybridCount--;
    }
  }

  for (const e of remaining) {
    if (selected.length >= count) break;
    if (!selected.find(s => s.id === e.id)) selected.push(e);
  }

  return selected.slice(0, count);
}

export function generateWorkout(
  level: LevelType,
  goal: GoalType,
  equipment: EquipmentType[],
  sessionLength: SessionLength = 'standard'
): GeneratedWorkout {
  const numRounds = sessionLength === 'express' ? 4 : 8;
  const workSeconds = sessionLength === 'endurance' ? 300 : 240;
  const restSeconds = 60;

  const pool = filterExercises(equipment, level);
  const rounds: WorkoutRound[] = [];
  let prevRound: Exercise[] = [];

  for (let i = 0; i < numRounds; i++) {
    const usedInRound = new Set<string>();
    const exercises = selectRoundExercises(pool, usedInRound, prevRound, goal, level);
    rounds.push({ roundNumber: i + 1, exercises });
    prevRound = exercises;
  }

  const name = WORKOUT_NAMES[Math.floor(Math.random() * WORKOUT_NAMES.length)];

  return { name, rounds, sessionLength, level, goal, workSeconds, restSeconds };
}
