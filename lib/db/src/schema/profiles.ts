import { boolean, date, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export const profiles = pgTable("profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  level: text("level").notNull(),
  goal: text("goal").notNull(),
  equipment: jsonb("equipment").$type<string[]>().notNull(),
  tier: text("tier").notNull(),
  trainingDays: text("training_days").notNull(),
  sessionDuration: text("session_duration").notNull(),
  primaryGoal: text("primary_goal").notNull(),
  consistency: text("consistency").notNull(),
  planSummary: text("plan_summary").notNull(),
  planFocus: text("plan_focus").notNull(),
  coachSignOff: text("coach_sign_off").notNull(),
  onboardingComplete: boolean("onboarding_complete").notNull().default(true),
  role: text("role").notNull().default("member"),
  injuries: jsonb("injuries").$type<string[]>().notNull().default([]),
  injuryNotes: text("injury_notes"),
  // Streak protection (rest-day pass) ledger. Authoritative on the server
  // so the client cannot tamper with balance / consumed days.
  streakFreezeBalance: integer("streak_freeze_balance").notNull().default(0),
  streakFrozenDates: jsonb("streak_frozen_dates").$type<string[]>().notNull().default([]),
  lastFreezeAccrualDate: date("last_freeze_accrual_date"),
  freezeSince: date("freeze_since"),
  freezeFirstUseShown: boolean("freeze_first_use_shown").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;
