import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useListCoachWorkoutSets,
  useLaunchWorkoutSet,
  useDuplicateWorkoutSet,
  getListWorkoutSetsQueryKey,
  type WorkoutSet,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, Spacing, getTopPad, getBotPad } from '@/constants/spacing';
import { HairlineGroup, HairlineRow } from '@/components/layout/Layout';
import { useWorkout } from '@/context/WorkoutContext';

export default function BrowseCoachSetsScreen() {
  const insets = useSafeAreaInsets();
  const list = useListCoachWorkoutSets({ published: true });
  const launch = useLaunchWorkoutSet();
  const duplicate = useDuplicateWorkoutSet();
  const qc = useQueryClient();
  const { setWorkout } = useWorkout();

  const onCopyToMine = async (s: WorkoutSet) => {
    try {
      await duplicate.mutateAsync({ id: s.id });
      await qc.invalidateQueries({ queryKey: getListWorkoutSetsQueryKey() });
      Alert.alert('Copied', `\u201c${s.name}\u201d is now in your My Workouts.`);
    } catch (e) {
      Alert.alert('Could not copy', e instanceof Error ? e.message : 'Try again.');
    }
  };

  const sets = list.data?.sets ?? [];
  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

  const onRun = async (s: WorkoutSet) => {
    try {
      const w = await launch.mutateAsync({ id: s.id });
      setWorkout(w);
      router.push('/workout' as never);
    } catch (e) {
      Alert.alert('Could not launch', e instanceof Error ? e.message : 'Try again.');
    }
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="arrow-left" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Coach sets</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.helper}>
          Coach-authored Tabata Sets with cues, regressions, and alternatives. Read-only — tap RUN
          to play, or copy ideas into your own Sets.
        </Text>

        {list.isLoading && (
          <View style={styles.spinner}><ActivityIndicator color={Colors.accent} /></View>
        )}

        {!list.isLoading && sets.length === 0 && (
          <View style={styles.empty}>
            <Feather name="users" size={28} color={Colors.muted} />
            <Text style={styles.emptyTitle}>No published sets yet</Text>
            <Text style={styles.emptyBody}>Coaches will post here soon.</Text>
          </View>
        )}

        {sets.map((s) => (
          <View key={s.id} style={styles.setBlock}>
            <View style={styles.setHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.setName} numberOfLines={1}>{s.name}</Text>
                <Text style={styles.setMeta}>
                  {s.format} · {s.outcome} · {s.level}
                </Text>
              </View>
              <Pressable
                onPress={() => onCopyToMine(s)}
                style={({ pressed }) => [styles.copyIcon, pressed && { opacity: 0.5 }]}
                accessibilityLabel="Copy to my workouts"
                hitSlop={8}
              >
                <Feather name="copy" size={16} color={Colors.muted} />
              </Pressable>
            </View>

            <HairlineGroup>
              {s.rounds.slice(0, 8).map((r, i, arr) => (
                <HairlineRow
                  key={r.roundNumber}
                  label={r.exercise.name}
                  sublabel={r.cues.length > 0 ? r.cues.join(' · ') : undefined}
                  value={`R${r.roundNumber} · ${r.prescription.reps}${r.prescription.unit ? ' ' + r.prescription.unit : ''}`}
                  isLast={i === arr.length - 1}
                />
              ))}
            </HairlineGroup>

            <Pressable
              style={({ pressed }) => [styles.runBtn, pressed && { opacity: 0.85 }]}
              onPress={() => onRun(s)}
            >
              <Feather name="play" size={14} color={Colors.arenaBlack} />
              <Text style={styles.runBtnText}>Run this set</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.arenaBlack },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: H_PAD,
    paddingBottom: 12,
  },
  iconBtn: { padding: 8 },
  headerTitle: { ...Typography.heading, color: Colors.white, fontSize: 18 },
  scroll: { paddingHorizontal: H_PAD, gap: Spacing.xl },
  helper: { ...Typography.bodySm, color: Colors.muted, marginBottom: 4 },
  spinner: { alignItems: 'center', paddingVertical: 32 },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyTitle: { ...Typography.label, color: Colors.muted, letterSpacing: 1.5 },
  emptyBody: { ...Typography.bodySm, color: Colors.muted },
  setBlock: { gap: Spacing.sm },
  setHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  setName: { ...Typography.title, color: Colors.white },
  setMeta: { ...Typography.label, color: Colors.accent, marginTop: 2 },
  copyIcon: { padding: 6 },
  runBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.accent,
    paddingVertical: 12,
    marginTop: 4,
  },
  runBtnText: { ...Typography.label, color: Colors.arenaBlack, letterSpacing: 1.5 },
});
