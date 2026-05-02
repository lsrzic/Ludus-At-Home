import { date, jsonb, pgTable, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export interface PlannedDay {
  date: string;
  focus: string;
  estimatedMinutes: number;
  isRest: boolean;
  sessionId?: string;
}

export const weeklyPlans = pgTable(
  "weekly_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    weekStart: date("week_start").notNull(),
    days: jsonb("days").$type<PlannedDay[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    weekUnique: uniqueIndex("weekly_plans_user_week").on(t.userId, t.weekStart),
  }),
);

export type WeeklyPlan = typeof weeklyPlans.$inferSelect;
export type InsertWeeklyPlan = typeof weeklyPlans.$inferInsert;
