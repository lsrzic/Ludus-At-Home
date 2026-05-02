import React, { createContext, useContext, useState } from 'react';
import type { Workout as ServerWorkout, Exercise as ServerExercise, Prescription } from '@workspace/api-client-react';

export type WorkoutExercise = ServerExercise;
export type Workout = ServerWorkout;

export interface CompletedWorkout {
  sessionId: string;
  totalReps: number;
  totalRounds: number;
  durationSeconds: number;
  plannedRounds: number;
  completed: boolean;
}

interface WorkoutContextType {
  workout: Workout | null;
  setWorkout: (w: Workout | null) => void;
  lastCompleted: CompletedWorkout | null;
  setLastCompleted: (c: CompletedWorkout | null) => void;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [lastCompleted, setLastCompleted] = useState<CompletedWorkout | null>(null);
  return (
    <WorkoutContext.Provider value={{ workout, setWorkout, lastCompleted, setLastCompleted }}>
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
