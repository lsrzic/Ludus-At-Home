import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import {
  useGetSubscription,
  getGetSubscriptionQueryKey,
  type Subscription as ApiSubscription,
} from '@workspace/api-client-react';
import { useRevenueCat } from '@/lib/revenuecat';

export type SubscriptionView = {
  status: ApiSubscription['status'];
  plan: string | null;
  trialEndsAt: Date | null;
  renewsAt: Date | null;
  willRenew: boolean;
  isPaid: boolean;
  store: ApiSubscription['store'];
  isLoading: boolean;
  refetch: () => Promise<unknown>;
};

function toView(data: ApiSubscription | undefined, isLoading: boolean, refetch: () => Promise<unknown>): SubscriptionView {
  if (!data) {
    return {
      status: 'free',
      plan: null,
      trialEndsAt: null,
      renewsAt: null,
      willRenew: false,
      isPaid: false,
      store: null,
      isLoading,
      refetch,
    };
  }
  return {
    status: data.status,
    plan: data.plan ?? null,
    trialEndsAt: data.trialEndsAt ? new Date(data.trialEndsAt) : null,
    renewsAt: data.renewsAt ? new Date(data.renewsAt) : null,
    willRenew: data.willRenew,
    isPaid: data.isPaid,
    store: data.store ?? null,
    isLoading,
    refetch,
  };
}

export function useSubscription(): SubscriptionView {
  const qc = useQueryClient();
  const query = useGetSubscription();
  const rc = useRevenueCat();

  const refetch = useCallback(async () => {
    await rc.refreshCustomerInfo().catch(() => {});
    await qc.invalidateQueries({ queryKey: getGetSubscriptionQueryKey() });
  }, [qc, rc]);

  // Refetch when the app foregrounds — covers the case where the webhook
  // landed while the user was on the App Store sheet or another app.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        qc.invalidateQueries({ queryKey: getGetSubscriptionQueryKey() });
      }
    });
    return () => sub.remove();
  }, [qc]);

  return toView(query.data, query.isLoading, refetch);
}
