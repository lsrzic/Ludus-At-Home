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
import { H_PAD, CARD_RADIUS, getTopPad, getBotPad } from '@/constants/spacing';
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
        <Text style={styles.headerTitle}>COACH SETS</Text>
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
          <View style={styles.spinner}><ActivityIndicator color={Colors.gold} /></View>
        )}

        {!list.isLoading && sets.length === 0 && (
          <View style={styles.empty}>
            <Feather name="users" size={28} color={Colors.muted} />
            <Text style={styles.emptyTitle}>NO PUBLISHED SETS YET</Text>
            <Text style={styles.emptyBody}>Coaches will post here soon.</Text>
          </View>
        )}

        {sets.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName} numberOfLines={1}>{s.name}</Text>
                <Text style={styles.cardMeta}>
                  {s.format.toUpperCase()} · {s.outcome.toUpperCase()} · {s.level.toUpperCase()}
                </Text>
              </View>
            </View>

            {s.rounds.slice(0, 8).map((r) => (
              <View key={r.roundNumber} style={styles.roundRow}>
                <Text style={styles.roundNum}>R{r.roundNumber}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exName} numberOfLines={1}>{r.exercise.name}</Text>
                  <Text style={styles.exMeta}>
                    {r.prescription.reps} {r.prescription.unit.toUpperCase()}
                  </Text>
                  {r.cues.length > 0 && (
                    <Text style={styles.cuesText} numberOfLines={2}>
                      <Text style={styles.cuesLabel}>CUES · </Text>{r.cues.join(' · ')}
                    </Text>
                  )}
                  {r.regressions.length > 0 && (
                    <Text style={styles.regsText} numberOfLines={1}>
                      <Text style={styles.regsLabel}>REGRESS · </Text>{r.regressions.join(', ')}
                    </Text>
                  )}
                </View>
              </View>
            ))}

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable style={[styles.runBtn, { flex: 1 }]} onPress={() => onRun(s)}>
                <Feather name="play" size={14} color={Colors.arenaBlack} />
                <Text style={styles.runBtnText}>RUN THIS SET</Text>
              </Pressable>
              <Pressable style={styles.copyBtn} onPress={() => onCopyToMine(s)} accessibilityLabel="Copy to my workouts">
                <Feather name="copy" size={14} color={Colors.gold} />
              </Pressable>
            </View>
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
  scroll: { paddingHorizontal: H_PAD, gap: 12 },
  helper: { ...Typography.bodyDetail, color: Colors.muted, marginBottom: 8 },
  spinner: { alignItems: 'center', paddingVertical: 32 },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyTitle: { ...Typography.label, color: Colors.muted, letterSpacing: 1.5 },
  emptyBody: { ...Typography.bodyDetail, color: Colors.muted },
  card: {
    borderWidth: 1,
    borderColor: Colors.gold_border,
    borderRadius: CARD_RADIUS,
    backgroundColor: Colors.glass.baseFill,
    padding: 14,
    gap: 8,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  cardName: { ...Typography.heading, color: Colors.white, fontSize: 16 },
  cardMeta: { ...Typography.label, color: Colors.gold, marginTop: 2 },
  roundRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.glass.whiteBorder,
  },
  roundNum: {
    ...Typography.label,
    color: Colors.gold,
    width: 24,
    letterSpacing: 1,
  },
  exName: { ...Typography.bodyDetail, color: Colors.white },
  exMeta: { ...Typography.label, color: Colors.muted, marginTop: 2 },
  cuesText: { ...Typography.bodyDetail, color: Colors.glass.whiteSoft, marginTop: 4 },
  cuesLabel: { color: Colors.gold, ...Typography.label },
  regsText: { ...Typography.bodyDetail, color: Colors.glass.whiteDim, marginTop: 2 },
  regsLabel: { color: Colors.muted, ...Typography.label },
  runBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.gold,
    paddingVertical: 12,
    borderRadius: 999,
    marginTop: 4,
  },
  runBtnText: { ...Typography.label, color: Colors.arenaBlack, letterSpacing: 1.5 },
  copyBtn: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold_border,
    marginTop: 4,
  },
});
