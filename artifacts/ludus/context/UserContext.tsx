import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@clerk/expo';
import { useQueryClient } from '@tanstack/react-query';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import {
  useGetProfile,
  useSubmitOnboarding,
  useCompleteSession,
  useSessionFeedback,
  useListRecentSessions,
  useImportSessions,
  useDeleteAccount,
  useGetStreak,
  useDismissFirstFreezeNote,
  getGetProfileQueryKey,
  getListRecentSessionsQueryKey,
  getGetStreakQueryKey,
  type Profile as ApiProfile,
  type RecentSession,
} from '@workspace/api-client-react';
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
export type InjuryAreaType =
  | 'none'
  | 'knee'
  | 'lower_back'
  | 'shoulder'
  | 'neck'
  | 'hip'
  | 'wrist_elbow'
  | 'ankle_foot';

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
  injuries?: InjuryAreaType[];
  injuryNotes?: string | null;
  onboardingSkipped?: boolean;
  onboardingCompletedAt?: number;
  role?: 'member' | 'coach';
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
  workoutSetId?: string | null;
  workoutSetName?: string | null;
}

export type SessionSwapSkipReason = 'hurts' | 'no_equipment' | 'too_easy' | 'boring' | 'other';

export interface SessionExerciseResult {
  exerciseId: string;
  completedReps: number;
  loadKg?: number;
  roundNumber?: number;
  skipped?: boolean;
  substitutedFor?: string;
  reason?: SessionSwapSkipReason;
}

interface UserContextType {
  profile: UserProfile | null;
  history: WorkoutHistoryEntry[];
  isLoading: boolean;
  saveProfile: (profile: UserProfile) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  addWorkoutHistory: (entry: Omit<WorkoutHistoryEntry, 'id'> & {
    sessionId?: string;
    results?: SessionExerciseResult[];
  }) => Promise<void>;
  updateLastFeedback: (feedback: 'too_hard' | 'just_right' | 'too_easy') => Promise<void>;
  submitFeedback: (sessionId: string, feedback: 'too_hard' | 'just_right' | 'too_easy') => Promise<void>;
  streak: number;
  streakError: boolean;
  freezesAvailable: number;
  frozenDates: string[];
  showFirstFreezeNote: boolean;
  dismissFirstFreezeNote: () => Promise<void>;
}

const PROFILE_CACHE_KEY = '@ludus_profile_cache';
const LEGACY_PROFILE_KEY = '@ludus_profile';
const LEGACY_HISTORY_KEY = '@ludus_history';
const LAST_SESSION_KEY = '@ludus_last_session_id';
const MIGRATED_KEY = '@ludus_migrated_v1';

const UserContext = createContext<UserContextType | undefined>(undefined);

function levelToConsistency(level: string): TrainingConsistencyType {
  if (level === 'beginner') return 'starting';
  if (level === 'advanced') return 'consistent';
  return 'some_weeks';
}

function equipmentToLevel(equipment: string[]): EquipmentLevelType {
  if (equipment.includes('kettlebell') || equipment.includes('pullupbar')) return 'full_gym';
  if (equipment.includes('dumbbells')) return 'basic';
  return 'bodyweight';
}

function apiProfileToLocal(p: ApiProfile): UserProfile {
  const equipment = (p.equipment ?? []) as EquipmentType[];
  return {
    name: p.name,
    level: p.level as LevelType,
    goal: p.goal as GoalType,
    equipment,
    onboardingComplete: p.onboardingComplete,
    tier: p.tier as TierType | undefined,
    trainingDays: p.trainingDays as TrainingDaysType | undefined,
    sessionDuration: p.sessionDuration as SessionDurationType | undefined,
    primaryGoal: p.primaryGoal as PrimaryGoalType | undefined,
    equipmentLevel: equipmentToLevel(equipment),
    trainingConsistency: levelToConsistency(p.level),
    planSummary: p.planSummary ?? undefined,
    planFocus: p.planFocus ?? undefined,
    coachSignOff: p.coachSignOff ?? undefined,
    role: (p.role === 'coach' ? 'coach' : 'member') as 'member' | 'coach',
    injuries: (p.injuries ?? []) as InjuryAreaType[],
    injuryNotes: p.injuryNotes ?? null,
  };
}

function recentSessionToHistory(s: RecentSession): WorkoutHistoryEntry {
  return {
    id: s.id,
    date: s.date,
    goal: (s.goal ?? 'hybrid') as GoalType,
    level: 'intermediate' as LevelType,
    totalRounds: s.totalRounds,
    totalReps: s.totalReps,
    durationSeconds: s.durationSeconds,
    completed: s.completed,
    feedback: s.feedback as WorkoutHistoryEntry['feedback'],
    workoutSetId: s.workoutSetId ?? null,
    workoutSetName: s.workoutSetName ?? null,
  };
}

function computeStreak(history: WorkoutHistoryEntry[]): number {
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
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const { isSignedIn, userId } = useAuth();
  const profileQuery = useGetProfile();
  const recentQuery = useListRecentSessions({ limit: 30 });
  const submitOnboarding = useSubmitOnboarding();
  const completeSession = useCompleteSession();
  const sessionFeedback = useSessionFeedback();
  const importSessions = useImportSessions();
  const deleteAccountMutation = useDeleteAccount();
  const streakQuery = useGetStreak();
  const dismissFirstFreezeMutation = useDismissFirstFreezeNote();

  const profile = useMemo<UserProfile | null>(() => {
    if (profileQuery.data) return apiProfileToLocal(profileQuery.data);
    return null;
  }, [profileQuery.data]);

  const history = useMemo<WorkoutHistoryEntry[]>(() => {
    const list = recentQuery.data?.sessions ?? [];
    return list.map(recentSessionToHistory).sort((a, b) => a.date - b.date);
  }, [recentQuery.data]);

  const isLoading = profileQuery.isLoading;
  // Server-authoritative streak + freeze ledger. Falls back to local
  // recompute only if the streak endpoint hasn't responded yet so we never
  // flash a stale "0 day streak" on first paint.
  const streak = streakQuery.data?.currentStreak ?? computeStreak(history);
  const freezesAvailable = streakQuery.data?.freezesAvailable ?? 0;
  const frozenDates = streakQuery.data?.frozenDates ?? [];
  const showFirstFreezeNote = streakQuery.data?.showFirstFreezeNote ?? false;

  const dismissFirstFreezeNote = useCallback(async () => {
    await dismissFirstFreezeMutation.mutateAsync();
    await qc.invalidateQueries({ queryKey: getGetStreakQueryKey() });
  }, [dismissFirstFreezeMutation, qc]);

  const saveProfile = useCallback(async (p: UserProfile) => {
    // Server requires non-empty name (1..60 chars). Onboarding "skip" and any
    // path that doesn't collect a name still needs to satisfy validation, so
    // fall back to a neutral default rather than 400-ing.
    const safeName = (p.name ?? '').trim() || 'Athlete';
    const injuries = (p.injuries && p.injuries.length > 0 ? p.injuries : ['none']) as InjuryAreaType[];
    const injuryNotes = p.injuryNotes && p.injuryNotes.trim() ? p.injuryNotes.trim() : null;
    await submitOnboarding.mutateAsync({
      data: {
        name: safeName,
        consistency: ((p.trainingConsistency ?? p.consistency ?? 'some_weeks') === 'scratch'
          ? 'starting'
          : (p.trainingConsistency ?? p.consistency ?? 'some_weeks')) as 'starting' | 'some_weeks' | 'consistent',
        primaryGoal: (p.primaryGoal ?? 'strength') as 'strength' | 'fat_loss' | 'endurance' | 'wellness',
        equipmentLevel: (p.equipmentLevel ?? 'basic') as 'bodyweight' | 'basic' | 'full_gym',
        trainingDays: (p.trainingDays ?? '3') as '2' | '3' | '4plus',
        sessionDuration: (p.sessionDuration ?? '20-30') as '10-15' | '20-30' | '30+',
        injuries: injuries as ('none' | 'knee' | 'lower_back' | 'shoulder' | 'neck' | 'hip' | 'wrist_elbow' | 'ankle_foot')[],
        injuryNotes,
      },
    });
    await qc.invalidateQueries({ queryKey: getGetProfileQueryKey() });
    // Cache locally for fast launches.
    try { await AsyncStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(p)); } catch {}
  }, [submitOnboarding, qc]);

  const updateProfile = useCallback(async (patch: Partial<UserProfile>) => {
    const current = profile;
    if (!current) throw new Error('No profile to update');
    const merged: UserProfile = { ...current, ...patch };
    await saveProfile(merged);
  }, [profile, saveProfile]);

  const deleteAccount = useCallback(async () => {
    await deleteAccountMutation.mutateAsync();
    qc.clear();
  }, [deleteAccountMutation, qc]);

  const addWorkoutHistory = useCallback(async (entry: Omit<WorkoutHistoryEntry, 'id'> & {
    sessionId?: string;
    results?: SessionExerciseResult[];
  }) => {
    let sid = entry.sessionId ?? null;
    if (!sid) {
      try { sid = await AsyncStorage.getItem(LAST_SESSION_KEY); } catch {}
    }
    if (!sid) return; // No session to attach to; skip silently.
    await completeSession.mutateAsync({
      id: sid,
      data: {
        totalRounds: entry.totalRounds,
        totalReps: entry.totalReps,
        durationSeconds: entry.durationSeconds,
        feedback: entry.feedback,
        results: entry.results ?? [],
      },
    });
    await qc.invalidateQueries({ queryKey: getListRecentSessionsQueryKey({ limit: 30 }) });
    await qc.invalidateQueries({ queryKey: getGetStreakQueryKey() });
  }, [completeSession, qc]);

  // One-time migration: on first signed-in mount, if local AsyncStorage has a
  // legacy profile and the server has none, replay onboarding.
  const migratedRef = useRef(false);
  useEffect(() => {
    if (!isSignedIn || !userId || migratedRef.current) return;
    if (profileQuery.isLoading) return;
    if (profileQuery.data?.onboardingComplete) return;
    migratedRef.current = true;
    (async () => {
      try {
        const flag = await AsyncStorage.getItem(`${MIGRATED_KEY}:${userId}`);
        if (flag) return;
        const raw = await AsyncStorage.getItem(LEGACY_PROFILE_KEY);
        if (!raw) return;
        const legacy = JSON.parse(raw) as Partial<UserProfile>;
        if (!legacy?.onboardingComplete) return;
        const tc = legacy.trainingConsistency ?? legacy.consistency;
        const mappedConsistency: 'starting' | 'some_weeks' | 'consistent' =
          tc === 'scratch' || tc === 'starting'
            ? 'starting'
            : tc === 'consistent'
              ? 'consistent'
              : 'some_weeks';
        const legacyInjuries = (legacy.injuries && legacy.injuries.length > 0
          ? legacy.injuries
          : ['none']) as InjuryAreaType[];
        await submitOnboarding.mutateAsync({
          data: {
            name: (legacy.name ?? '').trim() || 'Athlete',
            consistency: mappedConsistency,
            primaryGoal: (legacy.primaryGoal ?? 'strength') as 'strength' | 'fat_loss' | 'endurance' | 'wellness',
            equipmentLevel: (legacy.equipmentLevel ?? 'basic') as 'bodyweight' | 'basic' | 'full_gym',
            trainingDays: (legacy.trainingDays ?? '3') as '2' | '3' | '4plus',
            sessionDuration: (legacy.sessionDuration ?? '20-30') as '10-15' | '20-30' | '30+',
            injuries: legacyInjuries as ('none' | 'knee' | 'lower_back' | 'shoulder' | 'neck' | 'hip' | 'wrist_elbow' | 'ankle_foot')[],
            injuryNotes: legacy.injuryNotes ?? null,
          },
        });
        await qc.invalidateQueries({ queryKey: getGetProfileQueryKey() });

        // Backfill legacy workout history into the server. The import endpoint
        // creates one completed session row per entry, preserving the original
        // date so streak / week-plan / performance views match what users had
        // locally before signing in.
        try {
          const histRaw = await AsyncStorage.getItem(LEGACY_HISTORY_KEY);
          if (histRaw) {
            const legacyHistory = JSON.parse(histRaw) as Array<{
              date?: number;
              goal?: string;
              totalRounds?: number;
              totalReps?: number;
              durationSeconds?: number;
              completed?: boolean;
              feedback?: 'too_hard' | 'just_right' | 'too_easy';
            }>;
            const toImport = (Array.isArray(legacyHistory) ? legacyHistory : [])
              .filter((h) => typeof h?.date === 'number' && h.date > 0)
              .slice(-500)
              .map((h) => ({
                date: h.date as number,
                focus: typeof h.goal === 'string' ? h.goal : undefined,
                totalRounds: Math.max(0, Math.min(50, Math.round(h.totalRounds ?? 0))),
                totalReps: Math.max(0, Math.min(10000, Math.round(h.totalReps ?? 0))),
                durationSeconds: Math.max(0, Math.min(86400, Math.round(h.durationSeconds ?? 0))),
                completed: h.completed !== false,
                feedback: h.feedback,
              }));
            if (toImport.length > 0) {
              await importSessions.mutateAsync({ data: { sessions: toImport } });
              await qc.invalidateQueries({ queryKey: getListRecentSessionsQueryKey({ limit: 30 }) });
            }
          }
        } catch {
          // Best-effort backfill; do not block the migration flag below.
        }

        await AsyncStorage.setItem(`${MIGRATED_KEY}:${userId}`, '1');
      } catch {
        // Best-effort migration; swallow errors so onboarding flow still works.
      }
    })();
  }, [isSignedIn, userId, profileQuery.isLoading, profileQuery.data, submitOnboarding, importSessions, qc]);

  const updateLastFeedback = useCallback(async (feedback: 'too_hard' | 'just_right' | 'too_easy') => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    await sessionFeedback.mutateAsync({ id: last.id, data: { feedback } });
    await qc.invalidateQueries({ queryKey: getListRecentSessionsQueryKey({ limit: 30 }) });
  }, [history, sessionFeedback, qc]);

  const submitFeedback = useCallback(async (sessionId: string, feedback: 'too_hard' | 'just_right' | 'too_easy') => {
    if (!sessionId) return;
    await sessionFeedback.mutateAsync({ id: sessionId, data: { feedback } });
    await qc.invalidateQueries({ queryKey: getListRecentSessionsQueryKey({ limit: 30 }) });
  }, [sessionFeedback, qc]);

  return (
    <UserContext.Provider value={{ profile, history, isLoading, saveProfile, updateProfile, deleteAccount, addWorkoutHistory, updateLastFeedback, submitFeedback, streak, streakError: streakQuery.isError, freezesAvailable, frozenDates, showFirstFreezeNote, dismissFirstFreezeNote }}>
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
