import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const coachCache = pgTable("coach_cache", {
  key: text("key").primaryKey(),
  text: text("text").notNull(),
  source: text("source").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type CoachCache = typeof coachCache.$inferSelect;
