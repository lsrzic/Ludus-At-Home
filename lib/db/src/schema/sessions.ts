import { date, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  plannedDate: date("planned_date").notNull(),
  focus: text("focus").notNull(),
  status: text("status").notNull().default("planned"),
  workoutName: text("workout_name").notNull(),
  workSeconds: integer("work_seconds").notNull(),
  restSeconds: integer("rest_seconds").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull(),
  rounds: jsonb("rounds").$type<unknown>().notNull(),
  readinessSnapshot: integer("readiness_snapshot"),
  totalRounds: integer("total_rounds"),
  totalReps: integer("total_reps"),
  durationSeconds: integer("duration_seconds"),
  rpe: integer("rpe"),
  feedback: text("feedback"),
  // When the session was launched from an authored Workout Set, capture the
  // source set id so history/post-workout summary can attribute completion
  // back to the Set the user actually ran.
  workoutSetId: uuid("workout_set_id"),
  workoutSetName: text("workout_set_name"),
  plannedAt: timestamp("planned_at", { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;
