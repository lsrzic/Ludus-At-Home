import React, { createContext, useContext, useState } from 'react';
import { GeneratedWorkout } from '@/utils/workoutAlgorithm';

interface WorkoutContextType {
  workout: GeneratedWorkout | null;
  setWorkout: (w: GeneratedWorkout | null) => void;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
  return (
    <WorkoutContext.Provider value={{ workout, setWorkout }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error('useWorkout must be inside WorkoutProvider');
  return ctx;
}
