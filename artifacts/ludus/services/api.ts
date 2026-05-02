import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { setBaseUrl, setAuthTokenGetter } from '@workspace/api-client-react';

function resolveBaseUrl(): string {
  const expoConfigDomain = (Constants.expoConfig?.extra as Record<string, unknown> | undefined)
    ?.publicDomain;
  const envDomain =
    process.env.EXPO_PUBLIC_DOMAIN ??
    (typeof expoConfigDomain === 'string' ? expoConfigDomain : undefined);
  if (envDomain) return `https://${envDomain}`;
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return '';
}

let initialized = false;

export function initApiClient(): void {
  if (initialized) return;
  initialized = true;
  setBaseUrl(resolveBaseUrl());
}

let tokenGetter: (() => Promise<string | null>) | null = null;

export function registerAuthTokenGetter(getter: () => Promise<string | null>): void {
  tokenGetter = getter;
  setAuthTokenGetter(async () => (tokenGetter ? (await tokenGetter()) : null));
}
