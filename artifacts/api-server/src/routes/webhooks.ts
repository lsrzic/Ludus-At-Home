import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, subscriptions, users, type InsertSubscription } from "@workspace/db";

const router: IRouter = Router();

type RcEventType =
  | "INITIAL_PURCHASE"
  | "RENEWAL"
  | "NON_RENEWING_PURCHASE"
  | "CANCELLATION"
  | "EXPIRATION"
  | "BILLING_ISSUE"
  | "PRODUCT_CHANGE"
  | "UNCANCELLATION"
  | "REFUND"
  | "TRIAL_STARTED"
  | "TRIAL_CONVERTED"
  | "TRIAL_CANCELLED"
  | "SUBSCRIPTION_PAUSED"
  | "SUBSCRIPTION_EXTENDED"
  | "TEST";

interface RcEvent {
  type: RcEventType;
  app_user_id?: string;
  original_app_user_id?: string;
  aliases?: string[];
  product_id?: string;
  store?: string;
  environment?: string;
  expiration_at_ms?: number | null;
  purchased_at_ms?: number | null;
  original_purchase_at_ms?: number | null;
  period_type?: "TRIAL" | "INTRO" | "NORMAL" | string;
  cancel_reason?: string | null;
  is_trial_conversion?: boolean;
  entitlement_id?: string | null;
  entitlement_ids?: string[] | null;
  presented_offering_id?: string | null;
  subscriber_attributes?: Record<string, unknown>;
}

interface RcWebhookBody {
  event?: RcEvent;
  api_version?: string;
}

function mapStore(store: string | undefined | null): string | null {
  if (!store) return null;
  const s = store.toLowerCase();
  if (s === "app_store" || s === "ios" || s === "apple") return "app_store";
  if (s === "play_store" || s === "android" || s === "google" || s === "play") return "play_store";
  if (s === "stripe") return "stripe";
  if (s === "promotional" || s === "promo") return "promotional";
  return "unknown";
}

function mapEventToStatus(
  type: RcEventType,
  periodType: string | undefined,
): InsertSubscription["status"] {
  switch (type) {
    case "INITIAL_PURCHASE":
    case "TRIAL_STARTED":
      return periodType === "TRIAL" || periodType === "INTRO" ? "in_trial" : "active";
    case "RENEWAL":
    case "UNCANCELLATION":
    case "PRODUCT_CHANGE":
    case "TRIAL_CONVERTED":
    case "SUBSCRIPTION_EXTENDED":
    case "NON_RENEWING_PURCHASE":
      return "active";
    case "BILLING_ISSUE":
      return "in_grace_period";
    case "SUBSCRIPTION_PAUSED":
      return "paused";
    case "CANCELLATION":
    case "TRIAL_CANCELLED":
      // The subscription is still active until expiration_at_ms; willRenew is
      // set to false. Status stays "active" / "in_trial" until EXPIRATION.
      return periodType === "TRIAL" || periodType === "INTRO" ? "in_trial" : "active";
    case "EXPIRATION":
      return "expired";
    case "REFUND":
      return "cancelled";
    default:
      return "active";
  }
}

function willRenewForEvent(type: RcEventType): boolean {
  switch (type) {
    case "CANCELLATION":
    case "TRIAL_CANCELLED":
    case "EXPIRATION":
    case "REFUND":
    case "BILLING_ISSUE":
    case "SUBSCRIPTION_PAUSED":
      return false;
    default:
      return true;
  }
}

function tsFromMs(ms: number | null | undefined): Date | null {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) return null;
  return new Date(ms);
}

router.post("/webhooks/revenuecat", async (req, res, next) => {
  try {
    const expected = process.env.REVENUECAT_WEBHOOK_AUTH;
    const got = req.header("authorization") ?? req.header("Authorization");
    if (!expected) {
      req.log.warn("REVENUECAT_WEBHOOK_AUTH not set; rejecting webhook");
      res.status(503).json({ error: "webhook_not_configured" });
      return;
    }
    if (got !== expected) {
      req.log.warn({ got: got ? "<redacted>" : null }, "rejected revenuecat webhook (bad auth)");
      res.status(401).json({ error: "unauthorized" });
      return;
    }

    const body = req.body as RcWebhookBody;
    const event = body?.event;
    if (!event || !event.type) {
      res.status(400).json({ error: "missing_event" });
      return;
    }

    req.log.info(
      {
        type: event.type,
        appUserId: event.app_user_id,
        productId: event.product_id,
        store: event.store,
        env: event.environment,
        periodType: event.period_type,
      },
      "revenuecat webhook received",
    );

    if (event.type === "TEST") {
      res.json({ ok: true });
      return;
    }

    // Map the RevenueCat app_user_id back to our user. The mobile client
    // calls `Purchases.logIn(<clerk user id>)` so app_user_id is the Clerk
    // sub, namespaced as `clerk:<id>` to match the externalId we store.
    const candidates = [event.app_user_id, event.original_app_user_id, ...(event.aliases ?? [])]
      .filter((v): v is string => typeof v === "string" && v.length > 0)
      .map((v) => (v.startsWith("clerk:") ? v : `clerk:${v}`));

    let user: { id: string } | undefined;
    for (const externalId of candidates) {
      const rows = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.externalId, externalId))
        .limit(1);
      if (rows[0]) {
        user = rows[0];
        break;
      }
    }

    if (!user) {
      req.log.warn({ candidates }, "revenuecat webhook: user not found");
      // 200 so RevenueCat doesn't retry forever; the event is logged.
      res.json({ ok: true, ignored: "unknown_user" });
      return;
    }

    const status = mapEventToStatus(event.type, event.period_type);
    const willRenew = willRenewForEvent(event.type);
    const periodEnd = tsFromMs(event.expiration_at_ms);
    const trialEnd =
      event.period_type === "TRIAL" || event.period_type === "INTRO" ? periodEnd : null;
    const originalPurchaseAt = tsFromMs(event.original_purchase_at_ms);

    const values: InsertSubscription = {
      userId: user.id,
      entitlement: event.entitlement_id ?? event.entitlement_ids?.[0] ?? "pro",
      status,
      productId: event.product_id ?? null,
      store: mapStore(event.store),
      revenuecatCustomerId: event.app_user_id ?? event.original_app_user_id ?? null,
      originalPurchaseAt: originalPurchaseAt,
      trialEndAt: trialEnd,
      currentPeriodEndAt: periodEnd,
      willRenew,
      updatedAt: new Date(),
    };

    await db
      .insert(subscriptions)
      .values(values)
      .onConflictDoUpdate({
        target: subscriptions.userId,
        set: {
          entitlement: values.entitlement,
          status: values.status,
          productId: values.productId,
          store: values.store,
          revenuecatCustomerId: values.revenuecatCustomerId,
          originalPurchaseAt: values.originalPurchaseAt,
          trialEndAt: values.trialEndAt,
          currentPeriodEndAt: values.currentPeriodEndAt,
          willRenew: values.willRenew,
          updatedAt: values.updatedAt,
        },
      });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
