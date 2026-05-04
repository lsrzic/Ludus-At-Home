import React, { createContext, useContext, useState } from 'react';
import type { Workout as ServerWorkout, Exercise as ServerExercise, Prescription } from '@workspace/api-client-react';

export type WorkoutExercise = ServerExercise;
export type Workout = ServerWorkout;

export type SessionFeedback = 'too_hard' | 'just_right' | 'too_easy';

export interface CompletedWorkout {
  sessionId: string;
  totalReps: number;
  totalRounds: number;
  durationSeconds: number;
  plannedRounds: number;
  completed: boolean;
}

/** Scoped feedback — always paired with the sessionId it belongs to so that
 *  a later session never inherits a previous session's rating. */
export interface ScopedFeedback {
  sessionId: string;
  feedback: SessionFeedback;
}

interface WorkoutContextType {
  workout: Workout | null;
  setWorkout: (w: Workout | null) => void;
  lastCompleted: CompletedWorkout | null;
  setLastCompleted: (c: CompletedWorkout | null) => void;
  submittedFeedback: ScopedFeedback | null;
  setSubmittedFeedback: (f: ScopedFeedback | null) => void;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [lastCompleted, setLastCompleted] = useState<CompletedWorkout | null>(null);
  const [submittedFeedback, setSubmittedFeedback] = useState<ScopedFeedback | null>(null);
  return (
    <WorkoutContext.Provider value={{ workout, setWorkout, lastCompleted, setLastCompleted, submittedFeedback, setSubmittedFeedback }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error('useWorkout must be inside WorkoutProvider');
  return ctx;
}

export function formatPrescription(p: Prescription): string {
  if (p.unit === 'sec') return `${p.reps} SEC`;
  if (p.unit === 'm') return `${p.reps} M`;
  if (p.unit === 'each') return `${p.reps} EACH`;
  return `${p.reps} REPS`;
}
