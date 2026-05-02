import { integer, pgTable, real, serial, text, uuid } from "drizzle-orm/pg-core";
import { sessions } from "./sessions";

export const sessionExercises = pgTable("session_exercises", {
  id: serial("id").primaryKey(),
  sessionId: uuid("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  exerciseId: text("exercise_id").notNull(),
  roundNumber: integer("round_number").notNull(),
  prescribedReps: integer("prescribed_reps").notNull(),
  prescribedLoadKg: real("prescribed_load_kg"),
  completedReps: integer("completed_reps"),
  completedLoadKg: real("completed_load_kg"),
  substitutedFor: text("substituted_for"),
});

export type SessionExercise = typeof sessionExercises.$inferSelect;
export type InsertSessionExercise = typeof sessionExercises.$inferInsert;
