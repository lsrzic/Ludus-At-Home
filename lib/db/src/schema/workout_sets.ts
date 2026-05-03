import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export const workoutSets = pgTable("workout_sets", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  scope: text("scope").notNull(), // 'member' | 'coach'
  name: text("name").notNull(),
  outcome: text("outcome").notNull(), // 'strength' | 'cardio' | 'hybrid'
  level: text("level").notNull(), // 'beginner' | 'intermediate' | 'advanced'
  // 'tabata' for v1; column ready for future formats
  // (monsters, pyramids, amrap, emom, vines, pattern_runs, game, partner, competition)
  format: text("format").notNull().default("tabata"),
  workSeconds: integer("work_seconds").notNull().default(20),
  restSeconds: integer("rest_seconds").notNull().default(10),
  totalRounds: integer("total_rounds").notNull().default(8),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type WorkoutSet = typeof workoutSets.$inferSelect;
export type InsertWorkoutSet = typeof workoutSets.$inferInsert;
