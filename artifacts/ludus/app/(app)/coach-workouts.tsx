import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useListWorkoutSets,
  useDeleteWorkoutSet,
  useLaunchWorkoutSet,
  useUpdateWorkoutSet,
  useDuplicateWorkoutSet,
  getListWorkoutSetsQueryKey,
  type WorkoutSet,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, getTopPad, getBotPad } from '@/constants/spacing';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';

// Coach's Corner — only renders for users whose profile.role === 'coach'.
// We bounce non-coaches to /profile so they cannot deep-link in.
export default function CoachWorkoutsScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const qc = useQueryClient();
  const list = useListWorkoutSets({ scope: 'coach' });
  const del = useDeleteWorkoutSet();
  const launch = useLaunchWorkoutSet();
  const update = useUpdateWorkoutSet();
  const duplicate = useDuplicateWorkoutSet();
  const { setWorkout } = useWorkout();

  const isCoach = profile?.role === 'coach';
  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

  if (profile && !isCoach) {
    return (
      <View style={styles.root}>
        <View style={[styles.header, { paddingTop: topPad }]}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
            <Feather name="arrow-left" size={22} color={Colors.white} />
          </Pressable>
          <Text style={styles.headerTitle}>COACH'S CORNER</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.gate}>
          <Feather name="lock" size={28} color={Colors.gold} />
          <Text style={styles.gateTitle}>COACH ONLY</Text>
          <Text style={styles.gateBody}>
            This area is for verified Ludus coaches. If you should have access, contact support.
          </Text>
        </View>
      </View>
    );
  }

  const sets = list.data?.sets ?? [];

  const onDelete = (s: WorkoutSet) => {
    const run = async () => {
      try {
        await del.mutateAsync({ id: s.id });
        await qc.invalidateQueries({ queryKey: getListWorkoutSetsQueryKey() });
      } catch (e) {
        Alert.alert('Could not delete', e instanceof Error ? e.message : 'Try again.');
      }
    };
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Delete "${s.name}"?`)) run();
    } else {
      Alert.alert('Delete this set?', s.name, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: run },
      ]);
    }
  };

  const onTogglePublish = async (s: WorkoutSet) => {
    try {
      // Optimistic toggle: send the existing fields back via PUT with the
      // flipped publish flag. The server's gating still re-validates.
      await update.mutateAsync({
        id: s.id,
        data: {
          scope: s.scope,
          name: s.name,
          outcome: s.outcome,
          level: s.level,
          format: s.format,
          published: !s.published,
          rounds: s.rounds.map((r) => ({
            roundNumber: r.roundNumber,
            exerciseId: r.exerciseId,
            cues: r.cues,
            regressions: r.regressions,
            alternatives: r.alternatives,
          })),
        },
      });
      await qc.invalidateQueries({ queryKey: getListWorkoutSetsQueryKey() });
    } catch (e) {
      Alert.alert('Could not update', e instanceof Error ? e.message : 'Try again.');
    }
  };

  const onDuplicate = async (s: WorkoutSet) => {
    try {
      await duplicate.mutateAsync({ id: s.id });
      await qc.invalidateQueries({ queryKey: getListWorkoutSetsQueryKey() });
    } catch (e) {
      Alert.alert('Could not duplicate', e instanceof Error ? e.message : 'Try again.');
    }
  };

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
        <Text style={styles.headerTitle}>COACH'S CORNER</Text>
        <Pressable
          onPress={() =>
            router.push({ pathname: '/workout-creator', params: { scope: 'coach' } } as never)
          }
          style={styles.iconBtn}
          hitSlop={12}
          accessibilityLabel="New coach set"
        >
          <Feather name="plus" size={22} color={Colors.gold} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.helper}>
          Author Sets with cues, regressions, and alternatives. Toggle PUBLISH to make a Set
          discoverable in members\u2019 Browse Coach Sets feed.
        </Text>

        {list.isLoading && (
          <View style={styles.spinner}><ActivityIndicator color={Colors.gold} /></View>
        )}

        {!list.isLoading && sets.length === 0 && (
          <View style={styles.empty}>
            <Feather name="feather" size={28} color={Colors.muted} />
            <Text style={styles.emptyTitle}>NO COACH SETS YET</Text>
            <Text style={styles.emptyBody}>Tap + to author your first cued Set.</Text>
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
              <Pressable
                onPress={() => onTogglePublish(s)}
                style={[styles.pill, s.published ? styles.pillOn : styles.pillOff]}
                accessibilityLabel={s.published ? 'Unpublish' : 'Publish'}
              >
                <Text style={[styles.pillText, s.published ? styles.pillTextOn : styles.pillTextOff]}>
                  {s.published ? 'PUBLISHED' : 'DRAFT · TAP TO PUBLISH'}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.cardEx} numberOfLines={2}>
              {s.rounds.map((r) => r.exercise.name).join(' · ') || 'No exercises'}
            </Text>
            <View style={styles.cardActions}>
              <Pressable style={styles.runBtn} onPress={() => onRun(s)}>
                <Feather name="play" size={14} color={Colors.arenaBlack} />
                <Text style={styles.runBtnText}>RUN</Text>
              </Pressable>
              <Pressable
                style={styles.editBtn}
                onPress={() =>
                  router.push({
                    pathname: '/workout-creator',
                    params: { id: s.id, scope: s.scope },
                  } as never)
                }
              >
                <Feather name="edit-2" size={14} color={Colors.white} />
                <Text style={styles.editBtnText}>EDIT</Text>
              </Pressable>
              <Pressable style={styles.dupBtn} onPress={() => onDuplicate(s)} accessibilityLabel="Duplicate">
                <Feather name="copy" size={14} color={Colors.gold} />
              </Pressable>
              <Pressable style={styles.delBtn} onPress={() => onDelete(s)} accessibilityLabel="Delete">
                <Feather name="trash-2" size={14} color={Colors.danger} />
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
    borderColor: Colors.glass.whiteBorder,
    borderRadius: CARD_RADIUS,
    backgroundColor: Colors.glass.baseFill,
    padding: 14,
    gap: 8,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  cardName: { ...Typography.heading, color: Colors.white, fontSize: 16 },
  cardMeta: { ...Typography.label, color: Colors.gold, marginTop: 2 },
  cardEx: { ...Typography.bodyDetail, color: Colors.glass.whiteSoft },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  pillOn: { backgroundColor: Colors.gold_dim, borderColor: Colors.gold_border2 },
  pillOff: { backgroundColor: 'transparent', borderColor: Colors.glass.whiteBorder },
  pillText: { ...Typography.label, fontSize: 10, letterSpacing: 1.4 },
  pillTextOn: { color: Colors.gold },
  pillTextOff: { color: Colors.muted },
  cardActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  runBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.gold,
    paddingVertical: 10,
    borderRadius: 999,
  },
  runBtnText: { ...Typography.label, color: Colors.arenaBlack, letterSpacing: 1.5 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
  },
  editBtnText: { ...Typography.label, color: Colors.white, letterSpacing: 1.5 },
  dupBtn: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold_border,
  },
  delBtn: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.glass.dangerBorder,
  },
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: H_PAD },
  gateTitle: { ...Typography.heading, color: Colors.gold, letterSpacing: 2 },
  gateBody: { ...Typography.bodyDetail, color: Colors.muted, textAlign: 'center' },
});
