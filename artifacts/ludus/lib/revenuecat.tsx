import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesOffering, type PurchasesPackage } from 'react-native-purchases';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useAuth } from '@clerk/expo';
import { getGetSubscriptionQueryKey } from '@workspace/api-client-react';

const REVENUECAT_TEST_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_TEST_API_KEY;
const REVENUECAT_IOS_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY;
const REVENUECAT_ANDROID_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;

export const REVENUECAT_ENTITLEMENT_IDENTIFIER = 'pro';

function getRevenueCatApiKey(): string | null {
  // Allow the app to boot when keys aren't wired yet (the trial screen will
  // show an "unavailable" state instead of crashing).
  if (!REVENUECAT_TEST_API_KEY && !REVENUECAT_IOS_API_KEY && !REVENUECAT_ANDROID_API_KEY) {
    return null;
  }

  if (__DEV__ || Platform.OS === 'web' || Constants.executionEnvironment === 'storeClient') {
    return REVENUECAT_TEST_API_KEY ?? REVENUECAT_IOS_API_KEY ?? REVENUECAT_ANDROID_API_KEY ?? null;
  }
  if (Platform.OS === 'ios') return REVENUECAT_IOS_API_KEY ?? REVENUECAT_TEST_API_KEY ?? null;
  if (Platform.OS === 'android') return REVENUECAT_ANDROID_API_KEY ?? REVENUECAT_TEST_API_KEY ?? null;
  return REVENUECAT_TEST_API_KEY ?? null;
}

let configured = false;

export function initializeRevenueCat(): boolean {
  if (configured) return true;
  const apiKey = getRevenueCatApiKey();
  if (!apiKey) {
    console.warn('[revenuecat] Public API key not set; subscription features disabled.');
    return false;
  }
  Purchases.setLogLevel(__DEV__ ? Purchases.LOG_LEVEL.DEBUG : Purchases.LOG_LEVEL.WARN);
  Purchases.configure({ apiKey });
  configured = true;
  return true;
}

function appUserIdFor(clerkUserId: string | null | undefined): string | null {
  if (!clerkUserId) return null;
  // Mirror server-side externalId namespacing so the webhook can map back.
  return `clerk:${clerkUserId}`;
}

type SubscriptionContextValue = {
  isAvailable: boolean;
  customerInfo: CustomerInfo | null | undefined;
  offerings: PurchasesOffering | null | undefined;
  isSubscribed: boolean;
  isLoading: boolean;
  purchase: (pkg: PurchasesPackage) => Promise<CustomerInfo>;
  restore: () => Promise<CustomerInfo>;
  isPurchasing: boolean;
  isRestoring: boolean;
  refreshCustomerInfo: () => Promise<unknown>;
};

const Context = createContext<SubscriptionContextValue | null>(null);

export function RevenueCatProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const { userId, isSignedIn } = useAuth();
  const isAvailable = useMemo(() => initializeRevenueCat(), []);
  const lastIdentifiedRef = useRef<string | null>(null);

  // Identify the user with RevenueCat as soon as Clerk auth resolves so
  // webhook events map to the same Clerk-derived id we store server-side.
  useEffect(() => {
    if (!isAvailable) return;
    const desired = appUserIdFor(userId);
    if (desired && lastIdentifiedRef.current !== desired) {
      Purchases.logIn(desired)
        .then(() => {
          lastIdentifiedRef.current = desired;
        })
        .catch((e) => console.warn('[revenuecat] logIn failed', e));
    } else if (!isSignedIn && lastIdentifiedRef.current) {
      Purchases.logOut().catch(() => {});
      lastIdentifiedRef.current = null;
    }
  }, [isAvailable, userId, isSignedIn]);

  const customerInfoQuery = useQuery({
    enabled: isAvailable,
    queryKey: ['revenuecat', 'customer-info', userId ?? 'anon'],
    queryFn: async () => Purchases.getCustomerInfo(),
    staleTime: 60 * 1000,
  });

  const offeringsQuery = useQuery({
    enabled: isAvailable,
    queryKey: ['revenuecat', 'offerings'],
    queryFn: async () => {
      const o = await Purchases.getOfferings();
      return o.current;
    },
    staleTime: 5 * 60 * 1000,
  });

  const refreshAll = async () => {
    await customerInfoQuery.refetch();
    await qc.invalidateQueries({ queryKey: getGetSubscriptionQueryKey() });
  };

  const purchaseMutation = useMutation({
    mutationFn: async (pkg: PurchasesPackage) => {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      return customerInfo;
    },
    onSuccess: refreshAll,
  });

  const restoreMutation = useMutation({
    mutationFn: async () => Purchases.restorePurchases(),
    onSuccess: refreshAll,
  });

  const isSubscribed =
    customerInfoQuery.data?.entitlements.active?.[REVENUECAT_ENTITLEMENT_IDENTIFIER] !== undefined;

  const value: SubscriptionContextValue = {
    isAvailable,
    customerInfo: customerInfoQuery.data,
    offerings: offeringsQuery.data,
    isSubscribed,
    isLoading: customerInfoQuery.isLoading || offeringsQuery.isLoading,
    purchase: purchaseMutation.mutateAsync,
    restore: restoreMutation.mutateAsync,
    isPurchasing: purchaseMutation.isPending,
    isRestoring: restoreMutation.isPending,
    refreshCustomerInfo: refreshAll,
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useRevenueCat(): SubscriptionContextValue {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('useRevenueCat must be used inside RevenueCatProvider');
  return ctx;
}
