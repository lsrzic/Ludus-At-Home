import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGetWeekPlan } from '@workspace/api-client-react';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS } from '@/constants/spacing';

const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export default function ThisWeekScreen() {
  const insets = useSafeAreaInsets();
  const { data, isLoading, error } = useGetWeekPlan();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Feather name="arrow-left" size={20} color={Colors.muted} />
        </Pressable>
        <Text style={styles.title}>THIS WEEK</Text>
        <View style={{ width: 32 }} />
      </View>

      {isLoading && (
        <View style={styles.center}><ActivityIndicator color={Colors.crimson} /></View>
      )}

      {error && (
        <View style={styles.center}>
          <Text style={styles.errorText}>Couldn&apos;t load your plan. Pull-to-refresh later.</Text>
        </View>
      )}

      {data && (
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.weekStart}>Week of {data.weekStart}</Text>
          <View style={styles.daysCol}>
            {data.days.map((d, i) => {
              const date = new Date(d.date + 'T00:00:00Z');
              const dayLabel = DAY_LABELS[(date.getUTCDay() + 6) % 7];
              return (
                <View key={d.date} style={[styles.dayRow, d.isRest && styles.dayRowRest, d.completed && styles.dayRowDone]}>
                  <View style={styles.dayLabelCol}>
                    <Text style={styles.dayLabel}>{dayLabel}</Text>
                    <Text style={styles.dayDate}>{date.getUTCDate()}</Text>
                  </View>
                  <View style={styles.dayInfoCol}>
                    <Text style={styles.dayFocus} numberOfLines={1}>
                      {d.isRest ? 'REST DAY' : (d.focus || 'TRAINING').toUpperCase().replace('_', ' ')}
                    </Text>
                    <Text style={styles.dayMeta}>
                      {d.isRest ? 'Recover & move' : `${d.estimatedMinutes} min`}
                    </Text>
                  </View>
                  <View style={styles.dayStatusCol}>
                    {d.completed && <Feather name="check-circle" size={20} color={Colors.crimson} />}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.arenaBlack, paddingHorizontal: H_PAD },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  backBtn: { padding: 6 },
  title: { ...Typography.label, color: Colors.white, letterSpacing: 1.5 },
  scroll: { paddingBottom: 24, gap: 16 },
  weekStart: { ...Typography.bodySmall, color: Colors.stoneGrey, marginTop: 4 },
  daysCol: { gap: 10 },
  dayRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 14, borderRadius: CARD_RADIUS,
    backgroundColor: Colors.glass.whiteFill,
    borderWidth: 1, borderColor: Colors.glass.whiteBorder,
  },
  dayRowRest: { opacity: 0.55 },
  dayRowDone: { borderColor: Colors.crimson + '50' },
  dayLabelCol: { width: 50, alignItems: 'flex-start' },
  dayLabel: { ...Typography.label, color: Colors.stoneGrey },
  dayDate: { ...Typography.statMedium, color: Colors.white, fontSize: 22 },
  dayInfoCol: { flex: 1 },
  dayFocus: { ...Typography.label, color: Colors.white, letterSpacing: 1 },
  dayMeta: { ...Typography.bodySmall, color: Colors.stoneGrey, marginTop: 2 },
  dayStatusCol: { width: 28, alignItems: 'flex-end' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { ...Typography.bodySmall, color: Colors.stoneGrey },
});
