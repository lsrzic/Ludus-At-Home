export type EquipmentType = 'bodyweight' | 'dumbbells' | 'kettlebell' | 'bands' | 'pullupbar' | 'box' | 'jumprope';
export type GoalType = 'cardio' | 'strength' | 'hybrid';
export type LevelType = 'beginner' | 'intermediate' | 'advanced';
export type CategoryType = 'cardio' | 'strength' | 'hybrid';

export interface Exercise {
  id: string;
  name: string;
  category: CategoryType;
  equipment: EquipmentType[];
  difficulty: 1 | 2 | 3;
  isCompound: boolean;
  reps: {
    beginner: string;
    intermediate: string;
    advanced: string;
  };
}

export const EXERCISES: Exercise[] = [
  // === CARDIO ===
  { id: 'c1', name: 'Burpees', category: 'cardio', equipment: ['bodyweight'], difficulty: 2, isCompound: true, reps: { beginner: '8 reps', intermediate: '12 reps', advanced: '16 reps' } },
  { id: 'c2', name: 'Mountain Climbers', category: 'cardio', equipment: ['bodyweight'], difficulty: 1, isCompound: false, reps: { beginner: '20 reps', intermediate: '30 reps', advanced: '40 reps' } },
  { id: 'c3', name: 'High Knees', category: 'cardio', equipment: ['bodyweight'], difficulty: 1, isCompound: false, reps: { beginner: '30 sec', intermediate: '45 sec', advanced: '60 sec' } },
  { id: 'c4', name: 'Jumping Jacks', category: 'cardio', equipment: ['bodyweight'], difficulty: 1, isCompound: false, reps: { beginner: '25 reps', intermediate: '35 reps', advanced: '50 reps' } },
  { id: 'c5', name: 'Jump Rope', category: 'cardio', equipment: ['jumprope'], difficulty: 1, isCompound: false, reps: { beginner: '30 sec', intermediate: '45 sec', advanced: '60 sec' } },
  { id: 'c6', name: 'Box Jumps', category: 'cardio', equipment: ['box'], difficulty: 2, isCompound: true, reps: { beginner: '8 reps', intermediate: '12 reps', advanced: '16 reps' } },
  { id: 'c7', name: 'Lateral Bounds', category: 'cardio', equipment: ['bodyweight'], difficulty: 2, isCompound: false, reps: { beginner: '10 each', intermediate: '15 each', advanced: '20 each' } },
  { id: 'c8', name: 'Skaters', category: 'cardio', equipment: ['bodyweight'], difficulty: 2, isCompound: false, reps: { beginner: '12 each', intermediate: '16 each', advanced: '20 each' } },
  { id: 'c9', name: 'Tuck Jumps', category: 'cardio', equipment: ['bodyweight'], difficulty: 3, isCompound: false, reps: { beginner: '8 reps', intermediate: '12 reps', advanced: '16 reps' } },
  { id: 'c10', name: 'Sprint In Place', category: 'cardio', equipment: ['bodyweight'], difficulty: 1, isCompound: false, reps: { beginner: '20 sec', intermediate: '30 sec', advanced: '45 sec' } },
  { id: 'c11', name: 'Jump Squat', category: 'cardio', equipment: ['bodyweight'], difficulty: 2, isCompound: true, reps: { beginner: '10 reps', intermediate: '15 reps', advanced: '20 reps' } },
  { id: 'c12', name: 'Bear Crawl', category: 'cardio', equipment: ['bodyweight'], difficulty: 2, isCompound: true, reps: { beginner: '10 m', intermediate: '15 m', advanced: '20 m' } },
  { id: 'c13', name: 'Double Under Jumps', category: 'cardio', equipment: ['jumprope'], difficulty: 3, isCompound: false, reps: { beginner: '10 reps', intermediate: '20 reps', advanced: '30 reps' } },
  { id: 'c14', name: 'Box Step-Over', category: 'cardio', equipment: ['box'], difficulty: 1, isCompound: false, reps: { beginner: '10 each', intermediate: '15 each', advanced: '20 each' } },

  // === STRENGTH ===
  { id: 's1', name: 'Push-Ups', category: 'strength', equipment: ['bodyweight'], difficulty: 1, isCompound: true, reps: { beginner: '10 reps', intermediate: '16 reps', advanced: '22 reps' } },
  { id: 's2', name: 'Wide Push-Ups', category: 'strength', equipment: ['bodyweight'], difficulty: 1, isCompound: true, reps: { beginner: '8 reps', intermediate: '14 reps', advanced: '20 reps' } },
  { id: 's3', name: 'Diamond Push-Ups', category: 'strength', equipment: ['bodyweight'], difficulty: 2, isCompound: true, reps: { beginner: '6 reps', intermediate: '12 reps', advanced: '18 reps' } },
  { id: 's4', name: 'Pike Push-Ups', category: 'strength', equipment: ['bodyweight'], difficulty: 2, isCompound: true, reps: { beginner: '6 reps', intermediate: '10 reps', advanced: '15 reps' } },
  { id: 's5', name: 'Pull-Ups', category: 'strength', equipment: ['pullupbar'], difficulty: 2, isCompound: true, reps: { beginner: '4 reps', intermediate: '8 reps', advanced: '12 reps' } },
  { id: 's6', name: 'Chin-Ups', category: 'strength', equipment: ['pullupbar'], difficulty: 2, isCompound: true, reps: { beginner: '4 reps', intermediate: '8 reps', advanced: '12 reps' } },
  { id: 's7', name: 'Bodyweight Squats', category: 'strength', equipment: ['bodyweight'], difficulty: 1, isCompound: true, reps: { beginner: '15 reps', intermediate: '22 reps', advanced: '30 reps' } },
  { id: 's8', name: 'Reverse Lunges', category: 'strength', equipment: ['bodyweight'], difficulty: 1, isCompound: true, reps: { beginner: '10 each', intermediate: '14 each', advanced: '20 each' } },
  { id: 's9', name: 'Bulgarian Split Squats', category: 'strength', equipment: ['bodyweight'], difficulty: 2, isCompound: true, reps: { beginner: '8 each', intermediate: '12 each', advanced: '16 each' } },
  { id: 's10', name: 'Glute Bridges', category: 'strength', equipment: ['bodyweight'], difficulty: 1, isCompound: false, reps: { beginner: '15 reps', intermediate: '20 reps', advanced: '25 reps' } },
  { id: 's11', name: 'Plank Hold', category: 'strength', equipment: ['bodyweight'], difficulty: 1, isCompound: false, reps: { beginner: '30 sec', intermediate: '45 sec', advanced: '60 sec' } },
  { id: 's12', name: 'Side Plank', category: 'strength', equipment: ['bodyweight'], difficulty: 2, isCompound: false, reps: { beginner: '20 sec', intermediate: '35 sec', advanced: '50 sec' } },
  { id: 's13', name: 'Dumbbell Press', category: 'strength', equipment: ['dumbbells'], difficulty: 1, isCompound: true, reps: { beginner: '10 reps', intermediate: '14 reps', advanced: '18 reps' } },
  { id: 's14', name: 'Dumbbell Rows', category: 'strength', equipment: ['dumbbells'], difficulty: 1, isCompound: true, reps: { beginner: '10 each', intermediate: '14 each', advanced: '18 each' } },
  { id: 's15', name: 'Dumbbell Curls', category: 'strength', equipment: ['dumbbells'], difficulty: 1, isCompound: false, reps: { beginner: '10 reps', intermediate: '14 reps', advanced: '18 reps' } },
  { id: 's16', name: 'Dumbbell Tricep Ext', category: 'strength', equipment: ['dumbbells'], difficulty: 1, isCompound: false, reps: { beginner: '10 reps', intermediate: '14 reps', advanced: '18 reps' } },
  { id: 's17', name: 'Dumbbell Lateral Raise', category: 'strength', equipment: ['dumbbells'], difficulty: 1, isCompound: false, reps: { beginner: '12 reps', intermediate: '15 reps', advanced: '20 reps' } },
  { id: 's18', name: 'Romanian Deadlift', category: 'strength', equipment: ['dumbbells'], difficulty: 2, isCompound: true, reps: { beginner: '10 reps', intermediate: '14 reps', advanced: '18 reps' } },
  { id: 's19', name: 'Goblet Squat', category: 'strength', equipment: ['dumbbells', 'kettlebell'], difficulty: 1, isCompound: true, reps: { beginner: '12 reps', intermediate: '16 reps', advanced: '20 reps' } },
  { id: 's20', name: 'KB Goblet Squat', category: 'strength', equipment: ['kettlebell'], difficulty: 1, isCompound: true, reps: { beginner: '12 reps', intermediate: '16 reps', advanced: '20 reps' } },
  { id: 's21', name: 'Band Pull-Aparts', category: 'strength', equipment: ['bands'], difficulty: 1, isCompound: false, reps: { beginner: '15 reps', intermediate: '20 reps', advanced: '25 reps' } },
  { id: 's22', name: 'Band Rows', category: 'strength', equipment: ['bands'], difficulty: 1, isCompound: true, reps: { beginner: '12 reps', intermediate: '16 reps', advanced: '20 reps' } },
  { id: 's23', name: 'Box Step-Ups', category: 'strength', equipment: ['box'], difficulty: 1, isCompound: true, reps: { beginner: '10 each', intermediate: '14 each', advanced: '18 each' } },
  { id: 's24', name: 'Dips', category: 'strength', equipment: ['box', 'bodyweight'], difficulty: 2, isCompound: true, reps: { beginner: '8 reps', intermediate: '12 reps', advanced: '16 reps' } },
  { id: 's25', name: 'Superman Hold', category: 'strength', equipment: ['bodyweight'], difficulty: 1, isCompound: false, reps: { beginner: '12 reps', intermediate: '16 reps', advanced: '20 reps' } },
  { id: 's26', name: 'Hanging Knee Raises', category: 'strength', equipment: ['pullupbar'], difficulty: 2, isCompound: false, reps: { beginner: '8 reps', intermediate: '12 reps', advanced: '16 reps' } },

  // === HYBRID ===
  { id: 'h1', name: 'Thrusters', category: 'hybrid', equipment: ['dumbbells'], difficulty: 2, isCompound: true, reps: { beginner: '10 reps', intermediate: '14 reps', advanced: '18 reps' } },
  { id: 'h2', name: 'KB Swings', category: 'hybrid', equipment: ['kettlebell'], difficulty: 2, isCompound: true, reps: { beginner: '12 reps', intermediate: '18 reps', advanced: '25 reps' } },
  { id: 'h3', name: 'Man Makers', category: 'hybrid', equipment: ['dumbbells'], difficulty: 3, isCompound: true, reps: { beginner: '4 reps', intermediate: '6 reps', advanced: '10 reps' } },
  { id: 'h4', name: 'Devil Press', category: 'hybrid', equipment: ['dumbbells'], difficulty: 3, isCompound: true, reps: { beginner: '5 reps', intermediate: '8 reps', advanced: '12 reps' } },
  { id: 'h5', name: 'DB Clean & Press', category: 'hybrid', equipment: ['dumbbells'], difficulty: 2, isCompound: true, reps: { beginner: '8 each', intermediate: '12 each', advanced: '16 each' } },
  { id: 'h6', name: 'Turkish Get-Up', category: 'hybrid', equipment: ['kettlebell'], difficulty: 3, isCompound: true, reps: { beginner: '3 each', intermediate: '5 each', advanced: '7 each' } },
  { id: 'h7', name: 'Renegade Rows', category: 'hybrid', equipment: ['dumbbells'], difficulty: 2, isCompound: true, reps: { beginner: '6 each', intermediate: '10 each', advanced: '14 each' } },
  { id: 'h8', name: 'KB Clean', category: 'hybrid', equipment: ['kettlebell'], difficulty: 3, isCompound: true, reps: { beginner: '6 each', intermediate: '8 each', advanced: '12 each' } },
  { id: 'h9', name: 'Burpee Pull-Up', category: 'hybrid', equipment: ['pullupbar'], difficulty: 3, isCompound: true, reps: { beginner: '5 reps', intermediate: '8 reps', advanced: '12 reps' } },
  { id: 'h10', name: 'DB Snatch', category: 'hybrid', equipment: ['dumbbells'], difficulty: 3, isCompound: true, reps: { beginner: '5 each', intermediate: '8 each', advanced: '12 each' } },
  { id: 'h11', name: 'Band Pull-Through Squat', category: 'hybrid', equipment: ['bands'], difficulty: 2, isCompound: true, reps: { beginner: '10 reps', intermediate: '15 reps', advanced: '20 reps' } },
  { id: 'h12', name: 'Box Burpee', category: 'hybrid', equipment: ['box'], difficulty: 2, isCompound: true, reps: { beginner: '6 reps', intermediate: '10 reps', advanced: '14 reps' } },
];
