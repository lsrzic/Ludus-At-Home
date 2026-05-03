import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export const exercises = pgTable("exercises", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  pattern: text("pattern").notNull(),
  equipment: text("equipment").array().notNull().default([]),
  difficulty: integer("difficulty").notNull(),
  isCompound: boolean("is_compound").notNull().default(false),
  reps: jsonb("reps").$type<{ beginner: string; intermediate: string; advanced: string }>().notNull(),
  imageUrl: text("image_url"),
  scaler: text("scaler"),
  // Ludus Magnus CLUBBA tags: crawl, lower, upper, back, burpees, abs.
  clubbaTags: text("clubba_tags").array().notNull().default([]),
  // Coach-only fields (members can read but not write).
  cues: text("cues").array().notNull().default([]),
  regressions: text("regressions").array().notNull().default([]),
  alternatives: text("alternatives").array().notNull().default([]),
  // Provenance: system rows are immutable; user rows are owned by createdBy.
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  isSystem: boolean("is_system").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
});

export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = typeof exercises.$inferInsert;
