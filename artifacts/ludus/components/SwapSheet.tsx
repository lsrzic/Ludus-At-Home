import { Feather } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import GlassPanel from './GlassPanel';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { CARD_RADIUS, H_PAD } from '@/constants/spacing';
import {
  getSubstituteOptions,
  substituteExercise,
  type Exercise,
  type SwapSkipReason,
} from '@workspace/api-client-react';

type Props = {
  visible: boolean;
  onClose: () => void;
  sessionId: string | null;
  currentExerciseId: string | null;
  currentExerciseName: string | null;
  onSwapped: (replacement: Exercise, reason?: SwapSkipReason) => void;
};

const REASON_OPTIONS: { id: SwapSkipReason; label: string }[] = [
  { id: 'hurts', label: 'Hurts' },
  { id: 'no_equipment', label: 'No gear' },
  { id: 'too_easy', label: 'Too easy' },
  { id: 'boring', label: 'Boring' },
];

type LoadState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';

export default function SwapSheet({
  visible,
  onClose,
  sessionId,
  currentExerciseId,
  currentExerciseName,
  onSwapped,
}: Props) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<LoadState>('idle');
  const [alternatives, setAlternatives] = useState<Exercise[]>([]);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [reason, setReason] = useState<SwapSkipReason | null>(null);

  useEffect(() => {
    if (!visible) {
      setState('idle');
      setAlternatives([]);
      setApplyingId(null);
      setErrorText(null);
      setReason(null);
      return;
    }
    if (!sessionId || !currentExerciseId) {
      setState('error');
      setErrorText('No active session.');
      return;
    }
    let cancelled = false;
    setState('loading');
    setErrorText(null);
    (async () => {
      try {
        const res = await getSubstituteOptions(sessionId, currentExerciseId);
        if (cancelled) return;
        const list = res.alternatives ?? [];
        setAlternatives(list);
        setState(list.length === 0 ? 'empty' : 'ready');
      } catch (err) {
        if (cancelled) return;
        setState('error');
        setErrorText(err instanceof Error ? err.message : 'Could not load swaps.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [visible, sessionId, currentExerciseId]);

  const haptic = (style: 'light' | 'medium') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(
        style === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light,
      );
    }
  };

  const apply = async (alt: Exercise) => {
    if (!sessionId || !currentExerciseId || applyingId) return;
    setApplyingId(alt.id);
    setErrorText(null);
    try {
      const res = await substituteExercise(sessionId, {
        exerciseId: currentExerciseId,
        replacementId: alt.id,
        reason: reason ?? undefined,
      });
      haptic('medium');
      onSwapped(res.replacement, reason ?? undefined);
      onClose();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Swap failed.');
      setApplyingId(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <GlassPanel
            style={StyleSheet.absoluteFillObject}
            intensity={40}
            fill="rgba(14,14,18,0.80)"
            showTopHighlight={false}
          />
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Swap move</Text>
              {currentExerciseName ? (
                <Text style={styles.subtitle} numberOfLines={1}>
                  Replacing {currentExerciseName}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={12}
              accessibilityLabel="Close"
            >
              <Feather name="x" size={20} color={Colors.white} />
            </Pressable>
          </View>

          {(state === 'ready' || state === 'empty') && (
            <View style={styles.reasonsBlock}>
              <Text style={styles.reasonsLabel}>Tell Coach L why (optional)</Text>
              <View style={styles.reasonsRow}>
                {REASON_OPTIONS.map((opt) => {
                  const active = reason === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => {
                        haptic('light');
                        setReason((cur) => (cur === opt.id ? null : opt.id));
                      }}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={`Reason: ${opt.label}`}
                      style={({ pressed }) => [
                        styles.reasonChip,
                        active && styles.reasonChipActive,
                        pressed && styles.reasonChipPressed,
                      ]}
                    >
                      <Text style={[styles.reasonChipText, active && styles.reasonChipTextActive]}>
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {state === 'loading' && (
            <View style={styles.statusBlock}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.statusText}>Finding alternatives…</Text>
            </View>
          )}

          {state === 'empty' && (
            <View style={styles.statusBlock}>
              <Feather name="slash" size={28} color={Colors.muted} />
              <Text style={styles.statusText}>
                No alternatives available right now.
              </Text>
            </View>
          )}

          {state === 'error' && (
            <View style={styles.statusBlock}>
              <Feather name="alert-triangle" size={28} color={Colors.accent} />
              <Text style={styles.statusText}>
                {errorText ?? 'Could not load swaps.'}
              </Text>
            </View>
          )}

          {state === 'ready' && (
            <ScrollView
              style={{ maxHeight: 420 }}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            >
              {alternatives.map((alt) => {
                const busy = applyingId === alt.id;
                return (
                  <Pressable
                    key={alt.id}
                    onPress={() => {
                      haptic('light');
                      apply(alt);
                    }}
                    disabled={!!applyingId}
                    style={({ pressed }) => [
                      styles.card,
                      pressed && !applyingId && styles.cardPressed,
                      busy && styles.cardBusy,
                    ]}
                  >
                    <View style={styles.thumbWrap}>
                      {alt.imageUrl ? (
                        <ExpoImage
                          source={{ uri: alt.imageUrl }}
                          style={styles.thumb}
                          contentFit="cover"
                        />
                      ) : (
                        <View style={[styles.thumb, styles.thumbFallback]} />
                      )}
                    </View>
                    <View style={styles.info}>
                      <Text style={styles.cardName} numberOfLines={1}>
                        {alt.name}
                      </Text>
                      <Text style={styles.cardMeta} numberOfLines={1}>
                        {alt.category} · {alt.equipment.join(' / ')}
                      </Text>
                      {alt.scaler ? (
                        <Text style={styles.cardScaler} numberOfLines={2}>
                          {alt.scaler}
                        </Text>
                      ) : null}
                    </View>
                    {busy ? (
                      <ActivityIndicator color={Colors.accent} style={{ marginLeft: 8 }} />
                    ) : (
                      <Feather
                        name="chevron-right"
                        size={20}
                        color={Colors.muted}
                        style={{ marginLeft: 8 }}
                      />
                    )}
                  </Pressable>
                );
              })}
              {errorText ? <Text style={styles.inlineError}>{errorText}</Text> : null}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: H_PAD,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    overflow: 'hidden',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.glass.borderSubtle,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  title: { ...Typography.label, color: Colors.accent, letterSpacing: 1.2 },
  subtitle: { ...Typography.label, color: Colors.muted, marginTop: 2 },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
  },
  statusBlock: {
    paddingVertical: 36,
    alignItems: 'center',
    gap: 12,
  },
  statusText: {
    ...Typography.label,
    color: Colors.muted,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  list: { gap: 10, paddingBottom: 8 },
  reasonsBlock: { marginBottom: 12, gap: 8 },
  reasonsLabel: { ...Typography.label, color: Colors.muted },
  reasonsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reasonChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    backgroundColor: Colors.glass.baseFill,
  },
  reasonChipPressed: { opacity: 0.7 },
  reasonChipActive: { borderColor: Colors.accent, backgroundColor: Colors.glass.overlayLight },
  reasonChipText: { ...Typography.label, color: Colors.muted },
  reasonChipTextActive: { color: Colors.accent },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.glass.baseFill,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    paddingRight: 14,
    overflow: 'hidden',
    minHeight: 76,
  },
  cardPressed: { borderColor: Colors.accent, opacity: 0.92 },
  cardBusy: { opacity: 0.6 },
  thumbWrap: { width: 64, height: 76, flexShrink: 0 },
  thumb: { width: 64, height: 76 },
  thumbFallback: { backgroundColor: Colors.glass.overlayLight },
  info: { flex: 1, gap: 3, paddingVertical: 10 },
  cardName: { ...Typography.bodySm, color: Colors.white, lineHeight: 18 },
  cardMeta: { ...Typography.label, color: Colors.muted },
  cardScaler: { ...Typography.label, color: Colors.accent, marginTop: 2 },
  inlineError: { ...Typography.label, color: Colors.accent, marginTop: 8, textAlign: 'center' },
});
