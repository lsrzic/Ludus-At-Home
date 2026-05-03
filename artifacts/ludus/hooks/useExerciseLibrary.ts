import { useMemo } from 'react';
import {
  useListExercises,
  type ExerciseLibraryItem,
  type ListExercisesParams,
} from '@workspace/api-client-react';
import { EXERCISES as OFFLINE_EXERCISES } from '@/constants/exercises';

// Offline fallback so the app keeps working when the user is signed out, the
// API is unreachable, or the very first fetch hasn't returned yet. The shape
// mirrors the server schema closely enough for read-only consumers.
function offlineToItem(e: (typeof OFFLINE_EXERCISES)[number]): ExerciseLibraryItem {
  return {
    id: e.id,
    name: e.name,
    category: e.category as ExerciseLibraryItem['category'],
    pattern: 'full_body' as ExerciseLibraryItem['pattern'],
    equipment: e.equipment as unknown as ExerciseLibraryItem['equipment'],
    difficulty: e.difficulty as ExerciseLibraryItem['difficulty'],
    isCompound: e.isCompound,
    reps: e.reps,
    imageUrl: e.imageUrl ?? null,
    scaler: e.scaler ?? null,
    clubbaTags: [],
    cues: [],
    regressions: [],
    alternatives: [],
    isSystem: true,
    canEdit: false,
    createdBy: null,
  } as ExerciseLibraryItem;
}

export type UseExerciseLibraryResult = {
  exercises: ExerciseLibraryItem[];
  isLoading: boolean;
  isError: boolean;
  isOffline: boolean;
  refetch: () => Promise<unknown>;
};

export function useExerciseLibrary(params?: ListExercisesParams): UseExerciseLibraryResult {
  const query = useListExercises(params);

  // Use the offline catalog only when we have no successful response yet
  // (initial load, error, or signed-out). An empty array from the API is a
  // legitimate "no results" answer for the current filters and must be
  // surfaced as such.
  const hasResponse = query.data !== undefined;
  const exercises = useMemo<ExerciseLibraryItem[]>(() => {
    if (hasResponse) return query.data!.exercises;
    return OFFLINE_EXERCISES.map(offlineToItem);
  }, [hasResponse, query.data]);

  return {
    exercises,
    isLoading: query.isLoading,
    isError: query.isError,
    isOffline: !hasResponse && !query.isLoading,
    refetch: () => query.refetch(),
  };
}
