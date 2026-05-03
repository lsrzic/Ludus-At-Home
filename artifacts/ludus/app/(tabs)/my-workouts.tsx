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

export default function MyWorkoutsScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const qc = useQueryClient();
  const isCoach = profile?.role === 'coach';

  const list = useListWorkoutSets({ scope: 'member' });
  const del = useDeleteWorkoutSet();
  const launch = useLaunchWorkoutSet();
  const duplicate = useDuplicateWorkoutSet();
  const { setWorkout } = useWorkout();

  const onDuplicate = async (s: WorkoutSet) => {
    try {
      await duplicate.mutateAsync({ id: s.id });
      await qc.invalidateQueries({ queryKey: getListWorkoutSetsQueryKey() });
    } catch (e) {
      Alert.alert('Could not duplicate', e instanceof Error ? e.message : 'Try again.');
    }
  };

  const sets = list.data?.sets ?? [];
  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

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
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={12}
        >
          <Feather name="arrow-left" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>MY WORKOUTS</Text>
        <Pressable
          onPress={() =>
            router.push({ pathname: '/workout-creator', params: { scope: 'member' } } as never)
          }
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="New set"
          hitSlop={12}
        >
          <Feather name="plus" size={22} color={Colors.gold} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.helper}>
          Build a personal Tabata Set — 8 rounds of 20s work / 10s rest. Free tier: Tabata only.
          {isCoach ? ' Use Coach\u2019s Corner for cued, publishable sets.' : ''}
        </Text>

        {list.isLoading && (
          <View style={styles.spinner}><ActivityIndicator color={Colors.gold} /></View>
        )}

        {!list.isLoading && sets.length === 0 && (
          <View style={styles.empty}>
            <Feather name="inbox" size={28} color={Colors.muted} />
            <Text style={styles.emptyTitle}>NO SETS YET</Text>
            <Text style={styles.emptyBody}>Tap + to author your first Tabata Set.</Text>
          </View>
        )}

        {sets.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName} numberOfLines={1}>{s.name}</Text>
                <Text style={styles.cardMeta}>
                  {s.format.toUpperCase()} · {s.outcome.toUpperCase()} · {s.totalRounds} ROUNDS
                </Text>
              </View>
            </View>
            <Text style={styles.cardEx} numberOfLines={2}>
              {s.rounds.map((r) => r.exercise.name).join(' · ') || 'No exercises'}
            </Text>
            <View style={styles.cardActions}>
              <Pressable
                style={({ pressed }) => [styles.runBtn, pressed && { opacity: 0.85 }]}
                onPress={() => onRun(s)}
              >
                <Feather name="play" size={14} color={Colors.arenaBlack} />
                <Text style={styles.runBtnText}>RUN</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.editBtn, pressed && { opacity: 0.6 }]}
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
              <Pressable
                style={({ pressed }) => [styles.dupBtn, pressed && { opacity: 0.6 }]}
                onPress={() => onDuplicate(s)}
                accessibilityLabel="Duplicate"
              >
                <Feather name="copy" size={14} color={Colors.gold} />
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.delBtn, pressed && { opacity: 0.6 }]}
                onPress={() => onDelete(s)}
                accessibilityLabel="Delete"
              >
                <Feather name="trash-2" size={14} color={Colors.danger} />
              </Pressable>
            </View>
          </View>
        ))}

        {!isCoach && (
          <Pressable
            onPress={() => router.push('/browse-coach-sets' as never)}
            style={({ pressed }) => [styles.browseLink, pressed && { opacity: 0.7 }]}
          >
            <Feather name="users" size={14} color={Colors.gold} />
            <Text style={styles.browseLinkText}>BROWSE COACH SETS</Text>
          </Pressable>
        )}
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
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  cardName: { ...Typography.heading, color: Colors.white, fontSize: 16 },
  cardMeta: { ...Typography.label, color: Colors.gold, marginTop: 2 },
  cardEx: { ...Typography.bodyDetail, color: Colors.glass.whiteSoft },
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
  browseLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold_border,
  },
  browseLinkText: { ...Typography.label, color: Colors.gold, letterSpacing: 1.8 },
});
