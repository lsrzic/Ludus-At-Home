import { Feather } from '@expo/vector-icons';
import { useAuth, useUser as useClerkUser } from '@clerk/expo';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, BTN_H, BTN_RADIUS_PILL, CARD_RADIUS, Radius, Spacing, getTopPad, getBotPad } from '@/constants/spacing';
import { HairlineGroup, HairlineRow, SectionHeader } from '@/components/layout/Layout';
import { GOAL_LABEL, LEVEL_LABEL, EQUIPMENT_LABEL } from '@/lib/labels';
import { useUser } from '@/context/UserContext';
import { useSubscription, type SubscriptionView } from '@/hooks/useSubscription';

function confirm(title: string, message: string, onConfirm: () => void, confirmText = 'Confirm') {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, deleteAccount } = useUser();
  const { signOut } = useAuth();
  const { user: clerkUser } = useClerkUser();

  const [signingOut, setSigningOut] = useState(false);
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom, { offset: 16, min: 24 });

  const displayName = profile?.name ?? 'Athlete';
  const monogram = displayName.charAt(0);
  const email = clerkUser?.primaryEmailAddress?.emailAddress ?? '—';

  const handleSignOut = () => {
    confirm(
      'Sign out',
      'You can sign back in any time.',
      async () => {
        try {
          setSigningOut(true);
          await signOut();
          router.replace('/sign-in' as never);
        } catch (e) {
          setSigningOut(false);
          setError(e instanceof Error ? e.message : 'Sign out failed');
        }
      },
      'Sign out',
    );
  };

  const subscription = useSubscription();
  const subView = useSubscriptionDisplay(subscription);

  const openStoreForCurrentSub = () => {
    const store = subscription.store;
    // Route by where the subscription was actually purchased, not just the
    // device platform — a user can be on iOS but have a Stripe-billed sub.
    if (store === 'app_store') {
      Linking.openURL('https://apps.apple.com/account/subscriptions').catch(() => {});
      return;
    }
    if (store === 'play_store') {
      Linking.openURL('https://play.google.com/store/account/subscriptions').catch(() => {});
      return;
    }
    if (store === 'stripe') {
      Alert.alert(
        'Manage on the web',
        'This subscription is billed on the web. Sign in to your account online to update payment, change plan, or cancel.',
      );
      return;
    }
    if (store === 'promotional') {
      Alert.alert(
        'Complimentary access',
        'This subscription was granted to you and is not billed. Contact support if you need to make a change.',
      );
      return;
    }
    // unknown / null store — fall back to the device platform store as a best effort.
    if (Platform.OS === 'ios') {
      Linking.openURL('https://apps.apple.com/account/subscriptions').catch(() => {});
    } else if (Platform.OS === 'android') {
      Linking.openURL('https://play.google.com/store/account/subscriptions').catch(() => {});
    } else {
      Alert.alert(
        'Manage subscription',
        'Open the App Store or Play Store on your phone to manage this subscription.',
      );
    }
  };

  const handleManageSubscription = () => {
    // eslint-disable-next-line no-console
    console.log('[analytics] profile.subscription_row_tap', {
      status: subscription.status,
      action: subView.action,
      store: subscription.store,
    });
    if (subView.action === 'trial') {
      router.push('/trial' as never);
      return;
    }
    if (subView.action === 'retry') {
      subscription.refetch().catch(() => {});
      return;
    }
    if (subView.action === 'store') {
      if (Platform.OS === 'web' && (subscription.store === 'app_store' || subscription.store === 'play_store' || subscription.store == null)) {
        return;
      }
      // Billing issue / paused — explain first, then route on confirm so the
      // user understands why we're sending them to the store.
      if (subscription.status === 'in_grace_period' || subscription.status === 'paused') {
        const message =
          subscription.status === 'in_grace_period'
            ? 'There was a problem with your last payment. Update your payment method in the store to keep your subscription active.'
            : 'Your subscription is paused. Resume it in the store to get back to training.';
        Alert.alert(
          subscription.status === 'in_grace_period' ? 'Update payment method' : 'Resume subscription',
          message,
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'Open store', onPress: openStoreForCurrentSub },
          ],
        );
        return;
      }
      openStoreForCurrentSub();
      return;
    }
    // 'none' / 'loading' — do nothing
  };

  const handleStartDelete = () => setDeleteStep(1);

  const handleConfirmDelete = async () => {
    setError(null);
    setDeleting(true);
    try {
      await deleteAccount();
      try {
        await clerkUser?.delete();
      } catch (e) {
        // Server-side data is already gone. If Clerk delete fails, surface
        // it but still sign out so the user isn't left in a half-state.
        // eslint-disable-next-line no-console
        console.warn('Clerk delete failed', e);
      }
      try {
        await signOut();
      } catch {}
      router.replace('/sign-in' as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
      setDeleting(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: botPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
          >
            <Feather name="arrow-left" size={22} color={Colors.white} />
          </Pressable>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Identity */}
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{monogram}</Text>
          </View>
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {displayName}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {email}
          </Text>
        </View>

        {/* Plan summary */}
        <View style={styles.section}>
          <SectionHeader label="YOUR PLAN" />
          <HairlineGroup>
            <HairlineRow label="Goal" value={profile?.primaryGoal ? GOAL_LABEL[profile.primaryGoal] ?? profile.primaryGoal : '—'} />
            <HairlineRow label="Fitness level" value={profile?.trainingConsistency ? LEVEL_LABEL[profile.trainingConsistency] ?? profile.trainingConsistency : '—'} />
            <HairlineRow label="Equipment" value={profile?.equipmentLevel ? EQUIPMENT_LABEL[profile.equipmentLevel] ?? profile.equipmentLevel : '—'} isLast />
          </HairlineGroup>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <SectionHeader label="ACCOUNT" />
          <HairlineGroup>
            <HairlineRow
              icon="edit-2"
              label="Edit profile"
              chevron
              onPress={() => router.push('/edit-profile' as never)}
            />
            <HairlineRow
              icon="activity"
              label="Update injuries"
              sublabel="Edit limitations & notes"
              chevron
              onPress={() => router.push('/edit-injuries' as never)}
            />
            <HairlineRow
              icon="book-open"
              label="Exercise manager"
              sublabel={profile?.role === 'coach' ? 'Coach view · cues & regressions' : 'Browse the Ludus catalog'}
              chevron
              onPress={() => router.push('/exercise-manager' as never)}
            />
            <HairlineRow
              icon="zap"
              label="My workouts"
              sublabel="Personal Tabata Sets"
              chevron
              onPress={() => router.push('/my-workouts' as never)}
            />
            <HairlineRow
              icon="users"
              label="Browse coach sets"
              sublabel="Published Sets from coaches"
              chevron
              onPress={() => router.push('/browse-coach-sets' as never)}
            />
            {profile?.role === 'coach' && (
              <HairlineRow
                icon="feather"
                label="Coach's Corner"
                sublabel="Author Sets with cues & regressions"
                chevron
                onPress={() => router.push('/coach-workouts' as never)}
              />
            )}
            <HairlineRow
              icon="credit-card"
              label={subView.action === 'loading' ? 'Subscription' : subView.label}
              sublabel={subView.action === 'loading' ? 'Loading…' : subView.sublabel}
              chevron
              warning={subView.warning}
              onPress={handleManageSubscription}
              disabled={
                subView.action === 'none' ||
                subView.action === 'loading' ||
                (subView.action === 'store' && Platform.OS === 'web')
              }
            />
            <HairlineRow
              icon="log-out"
              label={signingOut ? 'Signing out…' : 'Sign out'}
              chevron
              onPress={handleSignOut}
              disabled={signingOut}
              isLast
            />
          </HairlineGroup>
        </View>

        <View style={styles.section}>
          <SectionHeader label="DANGER ZONE" />
          <HairlineGroup>
            <HairlineRow
              icon="trash-2"
              label="Delete account"
              chevron
              danger
              onPress={handleStartDelete}
              isLast
            />
          </HairlineGroup>
        </View>

        <Text style={styles.footnote}>
          Deleting your account permanently removes your profile, plan, and history.
        </Text>
      </ScrollView>

      {/* Step 1: explain */}
      {deleteStep === 1 && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete account?</Text>
            <Text style={styles.modalBody}>
              This permanently deletes your profile, training plan, and workout history. Your sign-in will also be removed. This cannot be undone.
            </Text>
            {error && <Text style={styles.errorText}>{error}</Text>}
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [styles.modalSecondary, pressed && { opacity: 0.7 }]}
                onPress={() => { setDeleteStep(0); setError(null); }}
              >
                <Text style={styles.modalSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.modalDanger, pressed && { opacity: 0.85 }]}
                onPress={() => { setDeleteConfirmText(''); setDeleteStep(2); }}
              >
                <Text style={styles.modalDangerText}>Continue</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Step 2: typed confirmation */}
      {deleteStep === 2 && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Type delete to confirm</Text>
            <Text style={styles.modalBody}>
              We need to be sure. Type <Text style={styles.modalBodyEmph}>DELETE</Text> below to permanently remove your account.
            </Text>
            <TextInput
              style={styles.modalInput}
              value={deleteConfirmText}
              onChangeText={setDeleteConfirmText}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder="DELETE"
              placeholderTextColor={Colors.muted}
              editable={!deleting}
            />
            {error && <Text style={styles.errorText}>{error}</Text>}
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [styles.modalSecondary, pressed && !deleting && { opacity: 0.7 }]}
                onPress={() => { setDeleteStep(0); setError(null); setDeleteConfirmText(''); }}
                disabled={deleting}
              >
                <Text style={styles.modalSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.modalDanger,
                  (deleteConfirmText.trim().toUpperCase() !== 'DELETE' || deleting) && styles.modalDangerDisabled,
                  pressed && !deleting && deleteConfirmText.trim().toUpperCase() === 'DELETE' && { opacity: 0.85 },
                ]}
                onPress={handleConfirmDelete}
                disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE' || deleting}
              >
                <Text style={styles.modalDangerText}>{deleting ? 'Deleting…' : 'Delete forever'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.rowStatic}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

function ActionRow({
  icon,
  label,
  sublabel,
  onPress,
  disabled,
  danger,
  warning,
  loading,
}: {
  icon: FeatherIconName;
  label: string;
  sublabel?: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
  warning?: boolean;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <View style={styles.actionRow} accessibilityRole="progressbar" accessibilityLabel="Loading subscription">
        <Feather name={icon} size={18} color={Colors.muted} />
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.skeletonLineLg} />
          <View style={styles.skeletonLineSm} />
        </View>
        <Feather name="chevron-right" size={18} color={Colors.muted} />
      </View>
    );
  }
  const accent = danger ? Colors.danger : warning ? Colors.accent : Colors.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.actionRow, pressed && !disabled && { opacity: 0.6 }, disabled && { opacity: 0.4 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={icon} size={18} color={accent} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.actionLabel, { color: accent }]}>{label}</Text>
        {sublabel && (
          <Text style={[styles.actionSublabel, warning && { color: Colors.accent }]}>{sublabel}</Text>
        )}
      </View>
      <Feather name="chevron-right" size={18} color={Colors.muted} />
    </Pressable>
  );
}

type SubDisplay = {
  label: string;
  sublabel?: string;
  action: 'trial' | 'store' | 'retry' | 'loading' | 'none';
  warning: boolean;
};

function useSubscriptionDisplay(sub: SubscriptionView): SubDisplay {
  // Tick at midnight so the trial countdown stays correct if the user lingers.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 5, 0);
    const ms = Math.max(1000, next.getTime() - now.getTime());
    const t = setTimeout(() => setTick((n) => n + 1), ms);
    return () => clearTimeout(t);
  }, [tick]);

  return useMemo<SubDisplay>(() => {
    // No cached data yet — show skeleton while the first fetch is in flight.
    if (!sub.hasData && sub.isLoading) {
      return { label: 'Subscription', action: 'loading', warning: false };
    }
    // First fetch errored and we have nothing to render — graceful, non-misleading.
    if (!sub.hasData && sub.isError) {
      return {
        label: 'Subscription unavailable',
        sublabel: 'Tap to retry',
        action: 'retry',
        warning: true,
      };
    }
    const planName = sub.plan ?? 'Pro';
    switch (sub.status) {
      case 'in_trial': {
        const days = daysUntil(sub.trialEndsAt);
        const sublabel =
          days == null
            ? 'Free trial'
            : days <= 0
              ? 'Free trial — ends today'
              : days === 1
                ? 'Free trial — 1 day left'
                : `Free trial — ${days} days left`;
        return { label: `${planName} · Trial`, sublabel, action: 'store', warning: false };
      }
      case 'active': {
        const date = formatDate(sub.renewsAt);
        const sublabel = date
          ? sub.willRenew
            ? `Renews ${date}`
            : `Cancels ${date}`
          : sub.willRenew
            ? 'Auto-renews'
            : 'Cancellation pending';
        return { label: planName, sublabel, action: 'store', warning: false };
      }
      case 'in_grace_period': {
        return {
          label: planName,
          sublabel: 'Billing issue — update payment method',
          action: 'store',
          warning: true,
        };
      }
      case 'paused': {
        return {
          label: planName,
          sublabel: 'Subscription paused — manage in store',
          action: 'store',
          warning: true,
        };
      }
      case 'expired':
      case 'cancelled': {
        return {
          label: 'Subscription expired',
          sublabel: 'Tap to resubscribe',
          action: 'trial',
          warning: false,
        };
      }
      case 'free':
      default:
        return {
          label: 'Free plan',
          sublabel: 'Start your free trial',
          action: 'trial',
          warning: false,
        };
    }
  }, [sub.status, sub.plan, sub.trialEndsAt, sub.renewsAt, sub.willRenew, sub.isLoading, sub.isError, sub.hasData, tick]);
}

function daysUntil(date: Date | null): number | null {
  if (!date) return null;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((startTarget - startToday) / (24 * 60 * 60 * 1000));
}

function formatDate(date: Date | null): string | null {
  if (!date) return null;
  try {
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return null;
  }
}

function Divider() {
  return <View style={styles.cardDivider} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.arenaBlack },
  scroll: { paddingHorizontal: H_PAD, gap: 24 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { ...Typography.label, color: Colors.white },
  iconBtn: { padding: 4 },

  identity: { alignItems: 'center', gap: 8, marginTop: 8 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.glass.whiteFill,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarText: {
    ...Typography.heading,
    color: Colors.white,
  },
  name: { ...Typography.heading, color: Colors.white },
  email: { ...Typography.bodySm, color: Colors.muted },

  section: { gap: 10 },
  sectionLabel: {
    ...Typography.label,
    color: Colors.muted,
  },
  card: {
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: CARD_RADIUS,
    backgroundColor: Colors.glass.baseFill,
    overflow: 'hidden',
  },
  cardDanger: {
    borderColor: Colors.glass.dangerBorder,
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.divider,
    marginHorizontal: 16,
  },

  rowStatic: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLabel: { ...Typography.label, color: Colors.muted },
  rowValue: { ...Typography.bodySm, color: Colors.white, flexShrink: 1, textAlign: 'right' },

  actionRow: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  actionLabel: { ...Typography.bodySm, color: Colors.white },
  actionSublabel: { ...Typography.caption, color: Colors.muted, marginTop: 2 },

  skeletonLineLg: {
    height: 14,
    width: '55%',
    borderRadius: 4,
    backgroundColor: Colors.glass.whiteFill,
  },
  skeletonLineSm: {
    height: 10,
    width: '40%',
    borderRadius: 4,
    backgroundColor: Colors.glass.whiteFill,
    opacity: 0.6,
  },

  footnote: {
    ...Typography.caption,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: -8,
  },

  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: H_PAD,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.surface,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.glass.dangerBorder,
    padding: 20,
    gap: 14,
  },
  modalTitle: { ...Typography.label, color: Colors.white },
  modalBody: { ...Typography.bodySm, color: Colors.white, opacity: 0.85 },
  modalBodyEmph: { color: Colors.danger, fontFamily: Typography.button.fontFamily },
  modalInput: {
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.white,
    fontSize: 16,
    letterSpacing: 2,
  },
  errorText: { color: Colors.danger, fontSize: 13 },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalSecondary: {
    flex: 1,
    height: BTN_H,
    borderRadius: BTN_RADIUS_PILL,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryText: { ...Typography.button, color: Colors.white },
  modalDanger: {
    flex: 1,
    height: BTN_H,
    borderRadius: BTN_RADIUS_PILL,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDangerDisabled: { opacity: 0.4 },
  modalDangerText: { ...Typography.button, color: Colors.arenaBlack },
});
