import { integer, pgTable, real, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export const exercisePerformance = pgTable(
  "exercise_performance",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id").notNull(),
    bestReps: integer("best_reps").notNull().default(0),
    lastReps: integer("last_reps").notNull().default(0),
    lastLoadKg: real("last_load_kg"),
    timesSeen: integer("times_seen").notNull().default(0),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
    lastFeedback: text("last_feedback"),
    fatigueIndex: real("fatigue_index").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    pk: uniqueIndex("exercise_performance_user_exercise").on(t.userId, t.exerciseId),
  }),
);

export type ExercisePerformance = typeof exercisePerformance.$inferSelect;
export type InsertExercisePerformance = typeof exercisePerformance.$inferInsert;
