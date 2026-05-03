import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export const subscriptions = pgTable("subscriptions", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  entitlement: text("entitlement").notNull().default("pro"),
  status: text("status").notNull(),
  productId: text("product_id"),
  store: text("store"),
  revenuecatCustomerId: text("revenuecat_customer_id"),
  originalPurchaseAt: timestamp("original_purchase_at", { withTimezone: true }),
  trialEndAt: timestamp("trial_end_at", { withTimezone: true }),
  currentPeriodEndAt: timestamp("current_period_end_at", { withTimezone: true }),
  willRenew: boolean("will_renew").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

export const ACTIVE_SUBSCRIPTION_STATUSES = new Set([
  "active",
  "in_trial",
  "in_grace_period",
]);

export function isActiveStatus(status: string | null | undefined): boolean {
  return !!status && ACTIVE_SUBSCRIPTION_STATUSES.has(status);
}
