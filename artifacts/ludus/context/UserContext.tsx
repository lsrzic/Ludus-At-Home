import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { EquipmentType, GoalType, LevelType } from '@/constants/exercises';

export type ConsistencyType = 'scratch' | 'some_weeks' | 'consistent';
export type NewGoalType = 'build_muscle' | 'get_leaner' | 'improve_fitness' | 'stay_active';
export type NewEquipmentType = 'dumbbells' | 'kettlebell' | 'barbell' | 'pullupbar' | 'bench' | 'bodyweight';
export type TrainingDaysType = '2' | '3' | '4plus';
export type TierType = 'RECRUIT' | 'WARRIOR' | 'GLADIATOR' | 'CHAMPION';

export type TrainingConsistencyType = 'starting' | 'some_weeks' | 'consistent';
export type SessionDurationType = '10-15' | '20-30' | '30+';
export type EquipmentLevelType = 'bodyweight' | 'basic' | 'full_gym';
export type PrimaryGoalType = 'strength' | 'fat_loss' | 'endurance' | 'wellness';

export interface UserProfile {
  level: LevelType;
  goal: GoalType;
  equipment: EquipmentType[];
  onboardingComplete: boolean;
  name?: string;
  consistency?: ConsistencyType;
  newGoal?: NewGoalType;
  newEquipment?: NewEquipmentType[];
  trainingDays?: TrainingDaysType;
  tier?: TierType;
  planSummary?: string;
  planFocus?: string;
  coachSignOff?: string;
  trainingConsistency?: TrainingConsistencyType;
  sessionDuration?: SessionDurationType;
  equipmentLevel?: EquipmentLevelType;
  primaryGoal?: PrimaryGoalType;
  onboardingSkipped?: boolean;
  onboardingCompletedAt?: number;
}

export interface WorkoutHistoryEntry {
  id: string;
  date: number;
  goal: GoalType;
  level: LevelType;
  totalRounds: number;
  totalReps: number;
  durationSeconds: number;
  completed: boolean;
  feedback?: 'too_hard' | 'just_right' | 'too_easy';
}

interface UserContextType {
  profile: UserProfile | null;
  history: WorkoutHistoryEntry[];
  isLoading: boolean;
  saveProfile: (profile: UserProfile) => Promise<void>;
  addWorkoutHistory: (entry: Omit<WorkoutHistoryEntry, 'id'>) => Promise<void>;
  updateLastFeedback: (feedback: 'too_hard' | 'just_right' | 'too_easy') => Promise<void>;
  streak: number;
}

const PROFILE_KEY = '@ludus_profile';
const HISTORY_KEY = '@ludus_history';

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [profileStr, historyStr] = await Promise.all([
          AsyncStorage.getItem(PROFILE_KEY),
          AsyncStorage.getItem(HISTORY_KEY),
        ]);
        if (profileStr) setProfile(JSON.parse(profileStr));
        if (historyStr) setHistory(JSON.parse(historyStr));
      } catch (_) {}
      setIsLoading(false);
    })();
  }, []);

  const saveProfile = useCallback(async (p: UserProfile) => {
    setProfile(p);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  }, []);

  const addWorkoutHistory = useCallback(async (entry: Omit<WorkoutHistoryEntry, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    const full: WorkoutHistoryEntry = { ...entry, id };
    const next = [...history, full];
    setHistory(next);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }, [history]);

  const updateLastFeedback = useCallback(async (feedback: 'too_hard' | 'just_right' | 'too_easy') => {
    if (history.length === 0) return;
    const next = [...history];
    next[next.length - 1] = { ...next[next.length - 1], feedback };
    setHistory(next);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }, [history]);

  const streak = (() => {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dayMs = 86400000;
    let count = 0;
    for (let i = 0; i < 365; i++) {
      const dayStart = todayMidnight - i * dayMs;
      const dayEnd = dayStart + dayMs;
      const hasWorkout = history.some(h => h.completed && h.date >= dayStart && h.date < dayEnd);
      if (hasWorkout) count++;
      else if (i > 0) break;
    }
    return count;
  })();

  return (
    <UserContext.Provider value={{ profile, history, isLoading, saveProfile, addWorkoutHistory, updateLastFeedback, streak }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be inside UserProvider');
  return ctx;
}

export function mapConsistencyToLevel(c: ConsistencyType): LevelType {
  if (c === 'scratch') return 'beginner';
  if (c === 'consistent') return 'advanced';
  return 'intermediate';
}

export function mapTrainingConsistencyToLevel(c: TrainingConsistencyType): LevelType {
  if (c === 'starting') return 'beginner';
  if (c === 'consistent') return 'advanced';
  return 'intermediate';
}

export function mapNewGoalToGoal(g: NewGoalType): GoalType {
  if (g === 'build_muscle' || g === 'get_leaner') return 'strength';
  if (g === 'improve_fitness') return 'hybrid';
  return 'cardio';
}

export function mapPrimaryGoalToGoal(g: PrimaryGoalType): GoalType {
  if (g === 'strength') return 'strength';
  if (g === 'fat_loss') return 'cardio';
  return 'hybrid';
}

export function mapEquipmentLevelToEquipment(e: EquipmentLevelType): EquipmentType[] {
  if (e === 'bodyweight') return ['bodyweight'];
  if (e === 'basic') return ['bodyweight', 'dumbbells'];
  return ['bodyweight', 'dumbbells', 'kettlebell', 'pullupbar'];
}

export function mapNewEquipmentToEquipment(eq: NewEquipmentType[]): EquipmentType[] {
  const map: Record<NewEquipmentType, EquipmentType | null> = {
    dumbbells: 'dumbbells',
    kettlebell: 'kettlebell',
    barbell: null,
    pullupbar: 'pullupbar',
    bench: null,
    bodyweight: 'bodyweight',
  };
  const result: EquipmentType[] = ['bodyweight'];
  eq.forEach(e => {
    const mapped = map[e];
    if (mapped && !result.includes(mapped)) result.push(mapped);
  });
  return result;
}

export function assignTier(
  consistency: ConsistencyType,
  days: TrainingDaysType,
  goal: NewGoalType,
  equipment: NewEquipmentType[]
): TierType {
  const hasBarbell = equipment.includes('barbell');
  const isConsistent = consistency === 'consistent';
  const is4plus = days === '4plus';
  const is3 = days === '3';
  const strengthGoal = goal === 'build_muscle' || goal === 'improve_fitness';

  if (isConsistent && is4plus && (hasBarbell || equipment.length >= 3)) return 'CHAMPION';
  if (isConsistent && (is3 || is4plus) && strengthGoal) return 'GLADIATOR';
  if (consistency === 'some_weeks' || days === '2') return 'WARRIOR';
  return 'RECRUIT';
}

export function buildPlanSummary(
  days: TrainingDaysType,
  equipment: NewEquipmentType[],
  goal: NewGoalType
): { summary: string; focus: string; duration: string } {
  const daysLabel = days === '2' ? '2x' : days === '3' ? '3x' : '4x';
  const durMap: Record<NewGoalType, Record<TrainingDaysType, string>> = {
    build_muscle: { '2': '35 min', '3': '40 min', '4plus': '45 min' },
    get_leaner: { '2': '25 min', '3': '30 min', '4plus': '30 min' },
    improve_fitness: { '2': '30 min', '3': '35 min', '4plus': '35 min' },
    stay_active: { '2': '25 min', '3': '30 min', '4plus': '30 min' },
  };
  const duration = durMap[goal][days];

  const hasBarbell = equipment.includes('barbell');
  const hasDumbbells = equipment.includes('dumbbells');
  const hasKettlebell = equipment.includes('kettlebell');
  const hasBench = equipment.includes('bench');
  const hasPullupBar = equipment.includes('pullupbar');

  let equipLabel = 'Bodyweight';
  if (hasBarbell && hasBench) equipLabel = 'Barbell + Bench';
  else if (hasBarbell) equipLabel = 'Barbell';
  else if (hasDumbbells && hasBench) equipLabel = 'Dumbbells + Bench';
  else if (hasDumbbells && hasKettlebell) equipLabel = 'Dumbbells + Kettlebell';
  else if (hasDumbbells) equipLabel = 'Dumbbells';
  else if (hasKettlebell && hasPullupBar) equipLabel = 'Kettlebell + Pull-up Bar';
  else if (hasKettlebell) equipLabel = 'Kettlebell';

  const focusMap: Record<NewGoalType, Record<TrainingDaysType, string>> = {
    build_muscle: {
      '2': 'Full-Body Strength — heavy compounds, progressive overload',
      '3': 'Strength & Hypertrophy — upper/lower split, barbell-focused',
      '4plus': 'Hypertrophy — body part split, high volume',
    },
    get_leaner: {
      '2': 'HIIT + Strength — supersets, max calorie burn',
      '3': 'Metabolic Conditioning — circuits, minimal rest',
      '4plus': 'Metabolic Conditioning — circuits, minimal rest, maximum burn',
    },
    improve_fitness: {
      '2': 'All-Round Fitness — varied movements, aerobic base',
      '3': 'Functional Fitness — varied, full-body conditioning',
      '4plus': 'Performance — conditioning, strength, mobility blend',
    },
    stay_active: {
      '2': 'Maintenance — steady movement, sustainable effort',
      '3': 'Active Lifestyle — low-intensity, consistent output',
      '4plus': 'Active Lifestyle — low-intensity, consistent output',
    },
  };

  const summary = `${daysLabel} per week · ${duration} · ${equipLabel}`;
  const focus = focusMap[goal][days];

  return { summary, focus, duration };
}
