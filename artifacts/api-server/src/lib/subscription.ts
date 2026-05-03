import type { Subscription } from "@workspace/db";
import { isActiveStatus } from "@workspace/db";

export const PRO_ENTITLEMENT = "pro";

export type SubscriptionResponse = {
  status: "free" | "active" | "in_trial" | "in_grace_period" | "paused" | "expired" | "cancelled";
  entitlement: string;
  plan: string | null;
  productId: string | null;
  store: "app_store" | "play_store" | "stripe" | "promotional" | "unknown" | null;
  trialEndsAt: string | null;
  renewsAt: string | null;
  willRenew: boolean;
  isPaid: boolean;
};

export function freeSubscriptionResponse(): SubscriptionResponse {
  return {
    status: "free",
    entitlement: PRO_ENTITLEMENT,
    plan: null,
    productId: null,
    store: null,
    trialEndsAt: null,
    renewsAt: null,
    willRenew: false,
    isPaid: false,
  };
}

export function subscriptionToResponse(sub: Subscription): SubscriptionResponse {
  const status = (sub.status ?? "free") as SubscriptionResponse["status"];
  return {
    status,
    entitlement: sub.entitlement,
    plan: sub.productId ?? null,
    productId: sub.productId ?? null,
    store: (sub.store as SubscriptionResponse["store"]) ?? null,
    trialEndsAt: sub.trialEndAt ? sub.trialEndAt.toISOString() : null,
    renewsAt: sub.currentPeriodEndAt ? sub.currentPeriodEndAt.toISOString() : null,
    willRenew: sub.willRenew,
    isPaid: isActiveStatus(sub.status),
  };
}
