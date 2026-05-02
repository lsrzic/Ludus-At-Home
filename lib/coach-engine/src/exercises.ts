export type EquipmentType =
  | "bodyweight"
  | "dumbbells"
  | "kettlebell"
  | "bands"
  | "pullupbar"
  | "box"
  | "jumprope";
export type CategoryType = "cardio" | "strength" | "hybrid";
export type LevelType = "beginner" | "intermediate" | "advanced";
export type GoalType = "cardio" | "strength" | "hybrid";
export type Pattern =
  | "push"
  | "pull"
  | "squat"
  | "hinge"
  | "core"
  | "carry"
  | "locomotion"
  | "jump"
  | "full_body";

export interface RepsByLevel {
  beginner: string;
  intermediate: string;
  advanced: string;
}

export interface ExerciseDef {
  id: string;
  name: string;
  category: CategoryType;
  pattern: Pattern;
  equipment: EquipmentType[];
  difficulty: 1 | 2 | 3;
  isCompound: boolean;
  reps: RepsByLevel;
  imageUrl?: string;
  scaler?: string;
}

// Source of truth for exercises (mirrors the mobile app's static catalog).
export const EXERCISES: ExerciseDef[] = [
  // CARDIO
  { id: "c1", name: "Burpees", category: "cardio", pattern: "full_body", equipment: ["bodyweight"], difficulty: 2, isCompound: true, reps: { beginner: "8 reps", intermediate: "12 reps", advanced: "16 reps" }, imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80", scaler: "Step-Back Burpee" },
  { id: "c2", name: "Mountain Climbers", category: "cardio", pattern: "core", equipment: ["bodyweight"], difficulty: 1, isCompound: false, reps: { beginner: "20 reps", intermediate: "30 reps", advanced: "40 reps" }, imageUrl: "https://images.unsplash.com/photo-1599058917765-a780eda07a3e?w=800&q=80", scaler: "Slow Mountain Climbers" },
  { id: "c3", name: "High Knees", category: "cardio", pattern: "locomotion", equipment: ["bodyweight"], difficulty: 1, isCompound: false, reps: { beginner: "30 sec", intermediate: "45 sec", advanced: "60 sec" }, imageUrl: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&q=80", scaler: "Marching in Place" },
  { id: "c4", name: "Jumping Jacks", category: "cardio", pattern: "locomotion", equipment: ["bodyweight"], difficulty: 1, isCompound: false, reps: { beginner: "25 reps", intermediate: "35 reps", advanced: "50 reps" }, imageUrl: "https://images.unsplash.com/photo-1576678927484-cc907957088c?w=800&q=80", scaler: "Step Jacks" },
  { id: "c5", name: "Jump Rope", category: "cardio", pattern: "locomotion", equipment: ["jumprope"], difficulty: 1, isCompound: false, reps: { beginner: "30 sec", intermediate: "45 sec", advanced: "60 sec" }, imageUrl: "https://images.unsplash.com/photo-1606889464198-fcb4e80e5f4a?w=800&q=80", scaler: "Invisible Jump Rope" },
  { id: "c6", name: "Box Jumps", category: "cardio", pattern: "jump", equipment: ["box"], difficulty: 2, isCompound: true, reps: { beginner: "8 reps", intermediate: "12 reps", advanced: "16 reps" }, imageUrl: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=80", scaler: "Box Step-Ups" },
  { id: "c7", name: "Lateral Bounds", category: "cardio", pattern: "jump", equipment: ["bodyweight"], difficulty: 2, isCompound: false, reps: { beginner: "10 each", intermediate: "15 each", advanced: "20 each" }, imageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80", scaler: "Side Steps" },
  { id: "c8", name: "Skaters", category: "cardio", pattern: "jump", equipment: ["bodyweight"], difficulty: 2, isCompound: false, reps: { beginner: "12 each", intermediate: "16 each", advanced: "20 each" }, imageUrl: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&q=80", scaler: "Slow Lateral Steps" },
  { id: "c9", name: "Tuck Jumps", category: "cardio", pattern: "jump", equipment: ["bodyweight"], difficulty: 3, isCompound: false, reps: { beginner: "8 reps", intermediate: "12 reps", advanced: "16 reps" }, imageUrl: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80", scaler: "Jump Squats" },
  { id: "c10", name: "Sprint In Place", category: "cardio", pattern: "locomotion", equipment: ["bodyweight"], difficulty: 1, isCompound: false, reps: { beginner: "20 sec", intermediate: "30 sec", advanced: "45 sec" }, imageUrl: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=800&q=80", scaler: "Jog in Place" },
  { id: "c11", name: "Jump Squat", category: "cardio", pattern: "squat", equipment: ["bodyweight"], difficulty: 2, isCompound: true, reps: { beginner: "10 reps", intermediate: "15 reps", advanced: "20 reps" }, imageUrl: "https://images.unsplash.com/photo-1566241142559-40e1dab266c6?w=800&q=80", scaler: "Bodyweight Squat" },
  { id: "c12", name: "Bear Crawl", category: "cardio", pattern: "locomotion", equipment: ["bodyweight"], difficulty: 2, isCompound: true, reps: { beginner: "10 m", intermediate: "15 m", advanced: "20 m" }, imageUrl: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&q=80", scaler: "Slow Bear Crawl" },

  // STRENGTH
  { id: "s1", name: "Push-Ups", category: "strength", pattern: "push", equipment: ["bodyweight"], difficulty: 1, isCompound: true, reps: { beginner: "10 reps", intermediate: "16 reps", advanced: "22 reps" }, imageUrl: "https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?w=800&q=80", scaler: "Knee Push-Ups" },
  { id: "s2", name: "Wide Push-Ups", category: "strength", pattern: "push", equipment: ["bodyweight"], difficulty: 1, isCompound: true, reps: { beginner: "8 reps", intermediate: "14 reps", advanced: "20 reps" }, imageUrl: "https://images.unsplash.com/photo-1521804906057-1df8fdb718b7?w=800&q=80", scaler: "Wide Knee Push-Ups" },
  { id: "s3", name: "Diamond Push-Ups", category: "strength", pattern: "push", equipment: ["bodyweight"], difficulty: 2, isCompound: true, reps: { beginner: "6 reps", intermediate: "12 reps", advanced: "18 reps" }, imageUrl: "https://images.unsplash.com/photo-1534367610401-9f5ed68180aa?w=800&q=80", scaler: "Close-Grip Knee Push-Ups" },
  { id: "s4", name: "Pike Push-Ups", category: "strength", pattern: "push", equipment: ["bodyweight"], difficulty: 2, isCompound: true, reps: { beginner: "6 reps", intermediate: "10 reps", advanced: "15 reps" }, imageUrl: "https://images.unsplash.com/photo-1510894347713-fc3ed6fdf539?w=800&q=80", scaler: "Decline Push-Ups" },
  { id: "s5", name: "Pull-Ups", category: "strength", pattern: "pull", equipment: ["pullupbar"], difficulty: 2, isCompound: true, reps: { beginner: "4 reps", intermediate: "8 reps", advanced: "12 reps" }, imageUrl: "https://images.unsplash.com/photo-1604480132736-44c188fe4d20?w=800&q=80", scaler: "Jumping Pull-Ups" },
  { id: "s6", name: "Chin-Ups", category: "strength", pattern: "pull", equipment: ["pullupbar"], difficulty: 2, isCompound: true, reps: { beginner: "4 reps", intermediate: "8 reps", advanced: "12 reps" }, imageUrl: "https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?w=800&q=80", scaler: "Jumping Chin-Ups" },
  { id: "s7", name: "Bodyweight Squats", category: "strength", pattern: "squat", equipment: ["bodyweight"], difficulty: 1, isCompound: true, reps: { beginner: "15 reps", intermediate: "22 reps", advanced: "30 reps" }, imageUrl: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&q=80", scaler: "Assisted Squats" },
  { id: "s8", name: "Reverse Lunges", category: "strength", pattern: "squat", equipment: ["bodyweight"], difficulty: 1, isCompound: true, reps: { beginner: "10 each", intermediate: "14 each", advanced: "20 each" }, imageUrl: "https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=800&q=80", scaler: "Split Stance Hold" },
  { id: "s9", name: "Bulgarian Split Squats", category: "strength", pattern: "squat", equipment: ["bodyweight"], difficulty: 2, isCompound: true, reps: { beginner: "8 each", intermediate: "12 each", advanced: "16 each" }, imageUrl: "https://images.unsplash.com/photo-1485395578879-6ba080f6f585?w=800&q=80", scaler: "Reverse Lunge" },
  { id: "s10", name: "Glute Bridges", category: "strength", pattern: "hinge", equipment: ["bodyweight"], difficulty: 1, isCompound: false, reps: { beginner: "15 reps", intermediate: "20 reps", advanced: "25 reps" }, imageUrl: "https://images.unsplash.com/photo-1587840171670-8b850147754e?w=800&q=80", scaler: "Foot-Elevated Glute Bridge" },
  { id: "s11", name: "Plank Hold", category: "strength", pattern: "core", equipment: ["bodyweight"], difficulty: 1, isCompound: false, reps: { beginner: "30 sec", intermediate: "45 sec", advanced: "60 sec" }, imageUrl: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80", scaler: "Knee Plank" },
  { id: "s12", name: "Side Plank", category: "strength", pattern: "core", equipment: ["bodyweight"], difficulty: 2, isCompound: false, reps: { beginner: "20 sec", intermediate: "35 sec", advanced: "50 sec" }, imageUrl: "https://images.unsplash.com/photo-1591384439941-8a8a4d8f3e4a?w=800&q=80", scaler: "Knee Side Plank" },
  { id: "s13", name: "Dumbbell Press", category: "strength", pattern: "push", equipment: ["dumbbells"], difficulty: 1, isCompound: true, reps: { beginner: "10 reps", intermediate: "14 reps", advanced: "18 reps" }, imageUrl: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80", scaler: "Light DB Press" },
  { id: "s14", name: "Dumbbell Rows", category: "strength", pattern: "pull", equipment: ["dumbbells"], difficulty: 1, isCompound: true, reps: { beginner: "10 each", intermediate: "14 each", advanced: "18 each" }, imageUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=80", scaler: "Band Rows" },
  { id: "s15", name: "Dumbbell Curls", category: "strength", pattern: "pull", equipment: ["dumbbells"], difficulty: 1, isCompound: false, reps: { beginner: "10 reps", intermediate: "14 reps", advanced: "18 reps" }, imageUrl: "https://images.unsplash.com/photo-1581009137042-c552e485697a?w=800&q=80", scaler: "Light Alternating Curls" },
  { id: "s16", name: "Dumbbell Tricep Ext", category: "strength", pattern: "push", equipment: ["dumbbells"], difficulty: 1, isCompound: false, reps: { beginner: "10 reps", intermediate: "14 reps", advanced: "18 reps" }, imageUrl: "https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=800&q=80", scaler: "Banded Tricep Pushdown" },
  { id: "s18", name: "Romanian Deadlift", category: "strength", pattern: "hinge", equipment: ["dumbbells"], difficulty: 2, isCompound: true, reps: { beginner: "10 reps", intermediate: "14 reps", advanced: "18 reps" }, imageUrl: "https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?w=800&q=80", scaler: "Good Morning" },
  { id: "s19", name: "Goblet Squat", category: "strength", pattern: "squat", equipment: ["dumbbells", "kettlebell"], difficulty: 1, isCompound: true, reps: { beginner: "12 reps", intermediate: "16 reps", advanced: "20 reps" }, imageUrl: "https://images.unsplash.com/photo-1609899537878-48a626dc47b8?w=800&q=80", scaler: "Bodyweight Squat" },
  { id: "s20", name: "KB Goblet Squat", category: "strength", pattern: "squat", equipment: ["kettlebell"], difficulty: 1, isCompound: true, reps: { beginner: "12 reps", intermediate: "16 reps", advanced: "20 reps" }, imageUrl: "https://images.unsplash.com/photo-1550977616-efc580084ac5?w=800&q=80", scaler: "Bodyweight Squat" },
  { id: "s23", name: "Box Step-Ups", category: "strength", pattern: "squat", equipment: ["box"], difficulty: 1, isCompound: true, reps: { beginner: "10 each", intermediate: "14 each", advanced: "18 each" }, imageUrl: "https://images.unsplash.com/photo-1571019613574-b31f4b24e0c4?w=800&q=80", scaler: "Low Step-Ups" },
  { id: "s24", name: "Dips", category: "strength", pattern: "push", equipment: ["box", "bodyweight"], difficulty: 2, isCompound: true, reps: { beginner: "8 reps", intermediate: "12 reps", advanced: "16 reps" }, imageUrl: "https://images.unsplash.com/photo-1577221084712-45b0445d2b00?w=800&q=80", scaler: "Assisted Dips" },
  { id: "s25", name: "Superman Hold", category: "strength", pattern: "core", equipment: ["bodyweight"], difficulty: 1, isCompound: false, reps: { beginner: "12 reps", intermediate: "16 reps", advanced: "20 reps" }, imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80", scaler: "Bird Dog" },
  { id: "s26", name: "Hanging Knee Raises", category: "strength", pattern: "core", equipment: ["pullupbar"], difficulty: 2, isCompound: false, reps: { beginner: "8 reps", intermediate: "12 reps", advanced: "16 reps" }, imageUrl: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=800&q=80", scaler: "Dead Hang" },

  // HYBRID
  { id: "h1", name: "Thrusters", category: "hybrid", pattern: "full_body", equipment: ["dumbbells"], difficulty: 2, isCompound: true, reps: { beginner: "10 reps", intermediate: "14 reps", advanced: "18 reps" }, imageUrl: "https://images.unsplash.com/photo-1526401485004-46910ecc8e51?w=800&q=80", scaler: "DB Front Squat" },
  { id: "h2", name: "KB Swings", category: "hybrid", pattern: "hinge", equipment: ["kettlebell"], difficulty: 2, isCompound: true, reps: { beginner: "12 reps", intermediate: "18 reps", advanced: "25 reps" }, imageUrl: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=800&q=80", scaler: "DB Deadlift" },
  { id: "h3", name: "Man Makers", category: "hybrid", pattern: "full_body", equipment: ["dumbbells"], difficulty: 3, isCompound: true, reps: { beginner: "4 reps", intermediate: "6 reps", advanced: "10 reps" }, imageUrl: "https://images.unsplash.com/photo-1605296867304-46d5465a13f1?w=800&q=80", scaler: "Renegade Row" },
  { id: "h5", name: "DB Clean & Press", category: "hybrid", pattern: "full_body", equipment: ["dumbbells"], difficulty: 2, isCompound: true, reps: { beginner: "8 each", intermediate: "12 each", advanced: "16 each" }, imageUrl: "https://images.unsplash.com/photo-1603287681836-b174ce5074c2?w=800&q=80", scaler: "DB High Pull" },
  { id: "h7", name: "Renegade Rows", category: "hybrid", pattern: "pull", equipment: ["dumbbells"], difficulty: 2, isCompound: true, reps: { beginner: "6 each", intermediate: "10 each", advanced: "14 each" }, imageUrl: "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&q=80", scaler: "Plank + DB Row" },
  { id: "h9", name: "Burpee Pull-Up", category: "hybrid", pattern: "full_body", equipment: ["pullupbar"], difficulty: 3, isCompound: true, reps: { beginner: "5 reps", intermediate: "8 reps", advanced: "12 reps" }, imageUrl: "https://images.unsplash.com/photo-1616803689943-5601631c7fec?w=800&q=80", scaler: "Burpee + Jump" },
  { id: "h10", name: "DB Snatch", category: "hybrid", pattern: "hinge", equipment: ["dumbbells"], difficulty: 3, isCompound: true, reps: { beginner: "5 each", intermediate: "8 each", advanced: "12 each" }, imageUrl: "https://images.unsplash.com/photo-1567598508481-65985588e295?w=800&q=80", scaler: "DB High Pull" },
  { id: "h12", name: "Box Burpee", category: "hybrid", pattern: "full_body", equipment: ["box"], difficulty: 2, isCompound: true, reps: { beginner: "6 reps", intermediate: "10 reps", advanced: "14 reps" }, imageUrl: "https://images.unsplash.com/photo-1552508744-4b805b93a980?w=800&q=80", scaler: "Box Step-Up Burpee" },
];

export function getExercise(id: string): ExerciseDef | undefined {
  return EXERCISES.find((e) => e.id === id);
}

export function parseRepsTarget(repStr: string): { reps: number; unit: "reps" | "sec" | "m" | "each" } {
  const match = repStr.match(/(\d+)/);
  const n = match ? parseInt(match[1], 10) : 10;
  if (/sec/i.test(repStr)) return { reps: n, unit: "sec" };
  if (/each/i.test(repStr)) return { reps: n, unit: "each" };
  if (/\bm\b/i.test(repStr)) return { reps: n, unit: "m" };
  return { reps: n, unit: "reps" };
}
