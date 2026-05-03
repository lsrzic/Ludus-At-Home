import { Feather } from '@expo/vector-icons';
import { useAuth, useUser as useClerkUser } from '@clerk/expo';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import React, { useState } from 'react';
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
import { H_PAD, BTN_H, BTN_RADIUS_PILL, CARD_RADIUS, Radius } from '@/constants/spacing';
import { useUser } from '@/context/UserContext';

const GOAL_LABEL: Record<string, string> = {
  strength: 'Get stronger',
  fat_loss: 'Burn fat / lean out',
  endurance: 'Build endurance',
  wellness: 'Feel better overall',
};

const LEVEL_LABEL: Record<string, string> = {
  starting: 'Starting from scratch',
  some_weeks: 'I train some weeks',
  consistent: "I'm consistent",
};

const EQUIPMENT_LABEL: Record<string, string> = {
  bodyweight: 'Just my body',
  basic: 'Basic gear (bands, DBs)',
  full_gym: 'Full home gym',
};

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

  const topPad = Platform.OS === 'web' ? 60 : insets.top + 8;
  const botPad = Platform.OS === 'web' ? 24 : Math.max(insets.bottom + 16, 24);

  const displayName = profile?.name ?? 'Athlete';
  const monogram = displayName.charAt(0).toUpperCase();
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

  const handleManageSubscription = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('https://apps.apple.com/account/subscriptions').catch(() => {});
    } else if (Platform.OS === 'android') {
      Linking.openURL('https://play.google.com/store/account/subscriptions').catch(() => {});
    }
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
        {/* Header */}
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
          <Text style={styles.headerTitle}>PROFILE</Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Identity */}
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{monogram}</Text>
          </View>
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {displayName.toUpperCase()}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {email}
          </Text>
        </View>

        {/* Plan summary */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>YOUR PLAN</Text>
          <View style={styles.card}>
            <Row label="Goal" value={profile?.primaryGoal ? GOAL_LABEL[profile.primaryGoal] ?? profile.primaryGoal : '—'} />
            <Divider />
            <Row label="Fitness level" value={profile?.trainingConsistency ? LEVEL_LABEL[profile.trainingConsistency] ?? profile.trainingConsistency : '—'} />
            <Divider />
            <Row label="Equipment" value={profile?.equipmentLevel ? EQUIPMENT_LABEL[profile.equipmentLevel] ?? profile.equipmentLevel : '—'} />
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
          <View style={styles.card}>
            <ActionRow
              icon="edit-2"
              label="Edit profile"
              onPress={() => router.push('/edit-profile' as never)}
            />
            <Divider />
            <ActionRow
              icon="credit-card"
              label="Manage subscription"
              sublabel={Platform.OS === 'web' ? 'Use the App Store or Play Store on your phone' : 'Opens system subscription manager'}
              onPress={handleManageSubscription}
              disabled={Platform.OS === 'web'}
            />
            <Divider />
            <ActionRow
              icon="log-out"
              label={signingOut ? 'Signing out…' : 'Sign out'}
              onPress={handleSignOut}
              disabled={signingOut}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>DANGER ZONE</Text>
          <View style={[styles.card, styles.cardDanger]}>
            <ActionRow
              icon="trash-2"
              label="Delete account"
              onPress={handleStartDelete}
              danger
            />
          </View>
        </View>

        <Text style={styles.footnote}>
          Deleting your account permanently removes your profile, plan, and history.
        </Text>
      </ScrollView>

      {/* Step 1: explain */}
      {deleteStep === 1 && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>DELETE ACCOUNT?</Text>
            <Text style={styles.modalBody}>
              This permanently deletes your profile, training plan, and workout history. Your sign-in will also be removed. This cannot be undone.
            </Text>
            {error && <Text style={styles.errorText}>{error}</Text>}
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [styles.modalSecondary, pressed && { opacity: 0.7 }]}
                onPress={() => { setDeleteStep(0); setError(null); }}
              >
                <Text style={styles.modalSecondaryText}>CANCEL</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.modalDanger, pressed && { opacity: 0.85 }]}
                onPress={() => { setDeleteConfirmText(''); setDeleteStep(2); }}
              >
                <Text style={styles.modalDangerText}>CONTINUE</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Step 2: typed confirmation */}
      {deleteStep === 2 && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>TYPE DELETE TO CONFIRM</Text>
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
                <Text style={styles.modalSecondaryText}>CANCEL</Text>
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
                <Text style={styles.modalDangerText}>{deleting ? 'DELETING…' : 'DELETE FOREVER'}</Text>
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
      <Text style={styles.rowLabel}>{label.toUpperCase()}</Text>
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
}: {
  icon: FeatherIconName;
  label: string;
  sublabel?: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.actionRow, pressed && !disabled && { opacity: 0.6 }, disabled && { opacity: 0.4 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={icon} size={18} color={danger ? Colors.danger : Colors.white} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.actionLabel, danger && { color: Colors.danger }]}>{label}</Text>
        {sublabel && <Text style={styles.actionSublabel}>{sublabel}</Text>}
      </View>
      <Feather name="chevron-right" size={18} color={Colors.muted} />
    </Pressable>
  );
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
  headerTitle: { ...Typography.sectionTitle, color: Colors.white },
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
    ...Typography.heroTitle,
    color: Colors.white,
  },
  name: { ...Typography.heading, color: Colors.white },
  email: { ...Typography.bodyDetail, color: Colors.muted },

  section: { gap: 10 },
  sectionLabel: {
    ...Typography.label,
    color: Colors.muted,
    textTransform: 'uppercase',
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
  rowValue: { ...Typography.pillText, color: Colors.white, flexShrink: 1, textAlign: 'right' },

  actionRow: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  actionLabel: { ...Typography.pillText, color: Colors.white },
  actionSublabel: { ...Typography.bodySmall, color: Colors.muted, marginTop: 2 },

  footnote: {
    ...Typography.bodySmall,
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
  modalTitle: { ...Typography.sectionTitle, color: Colors.white },
  modalBody: { ...Typography.bodyDetail, color: Colors.white, opacity: 0.85 },
  modalBodyEmph: { color: Colors.danger, fontFamily: Typography.buttonLabel.fontFamily },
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
  modalSecondaryText: { ...Typography.buttonLabel, color: Colors.white },
  modalDanger: {
    flex: 1,
    height: BTN_H,
    borderRadius: BTN_RADIUS_PILL,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDangerDisabled: { opacity: 0.4 },
  modalDangerText: { ...Typography.buttonLabelDanger, color: Colors.arenaBlack },
});
