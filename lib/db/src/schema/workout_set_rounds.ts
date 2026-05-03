import { integer, pgTable, serial, text, uuid } from "drizzle-orm/pg-core";
import { workoutSets } from "./workout_sets";

export const workoutSetRounds = pgTable("workout_set_rounds", {
  id: serial("id").primaryKey(),
  setId: uuid("set_id").notNull().references(() => workoutSets.id, { onDelete: "cascade" }),
  roundNumber: integer("round_number").notNull(),
  exerciseId: text("exercise_id").notNull(),
  // Per-exercise authoring overrides. When null, fall back to the exercise's
  // prescribed reps for the set's level at launch time.
  prescribedReps: integer("prescribed_reps"),
  prescribedUnit: text("prescribed_unit"), // 'reps' | 'sec' | 'm' | 'each'
  // Coach-only authoring fields. Members never write these — server gates it.
  cues: text("cues").array().notNull().default([]),
  regressions: text("regressions").array().notNull().default([]),
  alternatives: text("alternatives").array().notNull().default([]),
});

export type WorkoutSetRound = typeof workoutSetRounds.$inferSelect;
export type InsertWorkoutSetRound = typeof workoutSetRounds.$inferInsert;
