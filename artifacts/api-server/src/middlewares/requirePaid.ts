import type { NextFunction, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db, subscriptions, isActiveStatus } from "@workspace/db";

/**
 * Gate routes behind an active paid entitlement. Exported but intentionally
 * not applied anywhere yet (gating is a follow-up product decision).
 *
 * Must run after `requireAuth` so `req.user` is populated.
 */
export async function requirePaid(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: "unauthorized" });
      return;
    }
    const rows = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .limit(1);
    const sub = rows[0];
    if (!sub || !isActiveStatus(sub.status)) {
      res.status(403).json({ error: "payment_required" });
      return;
    }
    next();
  } catch (err) {
    req.log.error({ err }, "requirePaid middleware failed");
    res.status(500).json({ error: "subscription_check_failed" });
  }
}
