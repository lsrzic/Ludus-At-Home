import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { EquipmentType, GoalType, LevelType } from '@/constants/exercises';

export interface UserProfile {
  level: LevelType;
  goal: GoalType;
  equipment: EquipmentType[];
  onboardingComplete: boolean;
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
    const now = Date.now();
    const dayMs = 86400000;
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const dayStart = now - i * dayMs;
      const hasWorkout = history.some(h => h.date > dayStart - dayMs && h.date <= dayStart && h.completed);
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
