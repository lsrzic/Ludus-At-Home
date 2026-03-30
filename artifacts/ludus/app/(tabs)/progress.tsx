import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import RadarChart from '@/components/RadarChart';
import { useUser } from '@/context/UserContext';
import { calculatePerformanceArc, calculateReadiness } from '@/utils/readiness';

const ARC_LABELS = [
  { key: 'power', label: 'POWER' },
  { key: 'engine', label: 'ENGINE' },
  { key: 'recovery', label: 'RECOVERY' },
  { key: 'consistency', label: 'CONSISTENCY' },
  { key: 'mobility', label: 'MOBILITY' },
] as const;

function ArcBar({ label, value, prev }: { label: string; value: number; prev: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  const diff = value - prev;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value / 100,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  return (
    <View style={arcStyles.row}>
      <Text style={arcStyles.label}>{label}</Text>
      <View style={arcStyles.barTrack}>
        <Animated.View
          style={[
            arcStyles.barFill,
            { width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
          ]}
        />
      </View>
      <View style={arcStyles.right}>
        <Text style={arcStyles.value}>{value}</Text>
        {diff !== 0 && (
          <Text style={[arcStyles.diff, { color: diff > 0 ? Colors.successGreen : Colors.forgeRed }]}>
            {diff > 0 ? '+' : ''}{diff}%
          </Text>
        )}
      </View>
    </View>
  );
}

const arcStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  label: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    width: 90,
  },
  barTrack: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: 4,
    backgroundColor: Colors.arenaGold,
    borderRadius: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 70,
    justifyContent: 'flex-end',
  },
  value: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 13,
    color: Colors.white,
  },
  diff: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 10,
    letterSpacing: 0.5,
  },
});

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { history } = useUser();
  const metrics = calculatePerformanceArc(history);
  const readiness = calculateReadiness(history);

  const totalScore = Math.round(
    (metrics.power + metrics.engine + metrics.recovery + metrics.consistency + metrics.mobility) / 5
  );

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 8, paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Feather name="arrow-left" size={22} color={Colors.arenaGold} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.title}>PERFORMANCE ARC</Text>
            <Text style={styles.subtitle}>A live model of output, recovery, and discipline.</Text>
          </View>
        </View>

        <View style={styles.radarWrapper}>
          <RadarChart metrics={metrics} size={260} />
          <View style={styles.scoreOverlay}>
            <Text style={styles.totalScore}>{totalScore}</Text>
            <Text style={styles.scoreLabel}>/ 100</Text>
          </View>
        </View>

        {readiness.score >= 70 && (
          <View style={styles.insightCard}>
            <Text style={styles.insightText}>
              {readiness.score >= 85
                ? 'Momentum is high. Attendance and recovery are both strong. Keep pushing your engine.'
                : 'Consistency is building. Attendance is steady. Keep the recovery window tight.'}
            </Text>
          </View>
        )}

        <View style={styles.edgeCards}>
          <View style={styles.edgeCard}>
            <Text style={styles.edgeLabel}>TODAY'S EDGE</Text>
            <Text style={styles.edgeValue}>
              {metrics.recovery < 60 ? 'RECOVERY' : metrics.engine < 60 ? 'ENGINE' : 'POWER'}
            </Text>
          </View>
          <View style={styles.edgeCard}>
            <Text style={styles.edgeLabel}>BEST FOR TODAY</Text>
            <Text style={styles.edgeValue}>
              {metrics.consistency < 60 ? 'FOUNDATIONS' : 'ENGINE'}
            </Text>
          </View>
        </View>

        <View style={styles.arcShifts}>
          <Text style={styles.sectionTitle}>ARC SHIFTS (30 DAYS)</Text>
          <View style={styles.bars}>
            {ARC_LABELS.map(a => (
              <ArcBar
                key={a.key}
                label={a.label}
                value={metrics[a.key]}
                prev={Math.max(30, metrics[a.key] - 8)}
              />
            ))}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{history.filter(h => h.completed).length}</Text>
            <Text style={styles.statLbl}>SESSIONS</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{history.reduce((s, h) => s + h.totalReps, 0)}</Text>
            <Text style={styles.statLbl}>TOTAL REPS</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>
              {Math.floor(history.reduce((s, h) => s + h.durationSeconds, 0) / 60)}
            </Text>
            <Text style={styles.statLbl}>MINUTES</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  scroll: {
    paddingHorizontal: 24,
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  back: {
    padding: 4,
    marginTop: 2,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 22,
    color: Colors.white,
    letterSpacing: 2.5,
  },
  subtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.stoneGrey,
    lineHeight: 18,
  },
  radarWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  totalScore: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 32,
    color: Colors.white,
    lineHeight: 36,
  },
  scoreLabel: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 14,
    color: Colors.stoneGrey,
    letterSpacing: 1,
  },
  insightCard: {
    backgroundColor: Colors.iron,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  insightText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    lineHeight: 20,
  },
  edgeCards: {
    flexDirection: 'row',
    gap: 12,
  },
  edgeCard: {
    flex: 1,
    backgroundColor: Colors.iron,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  edgeLabel: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 10,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  edgeValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 14,
    color: Colors.arenaGold,
    letterSpacing: 1,
  },
  arcShifts: {
    gap: 16,
  },
  sectionTitle: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 11,
    letterSpacing: 2.5,
    color: Colors.arenaGold,
  },
  bars: {
    gap: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.iron,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 4,
  },
  statNum: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 24,
    color: Colors.championGold,
  },
  statLbl: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 9,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
});
