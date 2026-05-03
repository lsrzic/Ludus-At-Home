import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGetWeekPlan } from '@workspace/api-client-react';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, Spacing, getTopPad, getBotPad } from '@/constants/spacing';
import { HairlineGroup, HairlineRow } from '@/components/layout/Layout';

const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export default function ThisWeekScreen() {
  const insets = useSafeAreaInsets();
  const { data, isLoading, error } = useGetWeekPlan();

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Feather name="arrow-left" size={20} color={Colors.muted} />
        </Pressable>
        <Text style={styles.title}>This week</Text>
        <View style={{ width: 32 }} />
      </View>

      {isLoading && (
        <View style={styles.center}><ActivityIndicator color={Colors.accent} /></View>
      )}

      {error && (
        <View style={styles.center}>
          <Text style={styles.errorText}>Couldn&apos;t load your plan. Pull-to-refresh later.</Text>
        </View>
      )}

      {data && (
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.weekStart}>Week of {data.weekStart}</Text>
          <HairlineGroup>
            {data.days.map((d, i, arr) => {
              const date = new Date(d.date + 'T00:00:00Z');
              const dayLabel = DAY_LABELS[(date.getUTCDay() + 6) % 7];
              const focus = d.isRest ? 'Rest day' : (d.focus || 'Training').replace('_', ' ');
              return (
                <HairlineRow
                  key={d.date}
                  label={`${dayLabel} ${date.getUTCDate()}`}
                  sublabel={focus}
                  value={d.isRest ? 'Recover' : `${d.estimatedMinutes} min`}
                  rightContent={
                    d.completed ? (
                      <Feather name="check-circle" size={18} color={Colors.accent} />
                    ) : undefined
                  }
                  isLast={i === arr.length - 1}
                  disabled={d.isRest}
                />
              );
            })}
          </HairlineGroup>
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
  scroll: { paddingBottom: 24, gap: Spacing.md },
  weekStart: { ...Typography.caption, color: Colors.inkDim, marginTop: 4, marginBottom: Spacing.sm },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { ...Typography.caption, color: Colors.inkDim },
});
