import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import RadarChart from '@/components/RadarChart';
import { useUser } from '@/context/UserContext';
import { calculatePerformanceArc, calculateReadiness } from '@/utils/readiness';

const ARC_LABELS = [
  { key: 'power',       label: 'POWER'       },
  { key: 'engine',      label: 'ENGINE'      },
  { key: 'recovery',    label: 'RECOVERY'    },
  { key: 'consistency', label: 'CONSISTENCY' },
  { key: 'mobility',    label: 'MOBILITY'    },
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
          <Text style={[arcStyles.diff, { color: diff > 0 ? Colors.arenaGold : Colors.stoneGrey }]}>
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
    gap: 12,
  },
  label: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    width: 88,
  },
  barTrack: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  barFill: {
    height: 2,
    backgroundColor: Colors.arenaGold,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: 68,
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

  const primaryEdge = metrics.recovery < 60 ? 'RECOVERY' : metrics.engine < 60 ? 'ENGINE' : 'POWER';
  const bestToday = metrics.consistency < 60 ? 'FOUNDATIONS' : 'ENGINE';

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 8, paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Feather name="arrow-left" size={20} color={Colors.stoneGrey} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.title}>PERFORMANCE ARC</Text>
            <Text style={styles.subtitle}>A live model of output, recovery, and discipline.</Text>
          </View>
        </View>

        {/* Radar + score */}
        <View style={styles.radarWrapper}>
          <RadarChart metrics={metrics} size={240} />
          <View style={styles.scoreOverlay}>
            <Text style={styles.totalScore}>{totalScore}</Text>
            <Text style={styles.scoreLabel}>/ 100</Text>
          </View>
        </View>

        {/* Insight — inline text, no card box */}
        {readiness.score >= 70 && (
          <View style={styles.insight}>
            <View style={styles.insightRule} />
            <Text style={styles.insightText}>
              {readiness.score >= 85
                ? 'Momentum is high. Attendance and recovery are both strong. Keep pushing your engine.'
                : 'Consistency is building. Attendance is steady. Keep the recovery window tight.'}
            </Text>
          </View>
        )}

        {/* Edge section — dominant + subordinate, NOT equal siblings */}
        <View style={styles.edgeSection}>
          <Text style={styles.edgeSectionLabel}>TODAY'S FOCUS</Text>
          <View style={styles.edgeLayout}>
            {/* Dominant edge */}
            <View style={styles.edgePrimary}>
              <View style={styles.edgePrimaryAccent} />
              <View style={styles.edgePrimaryContent}>
                <Text style={styles.edgePrimaryLabel}>TODAY'S EDGE</Text>
                <Text style={styles.edgePrimaryValue}>{primaryEdge}</Text>
              </View>
            </View>
            {/* Subordinate — smaller, right-aligned */}
            <View style={styles.edgeSecondary}>
              <Text style={styles.edgeSecondaryLabel}>BEST FOR TODAY</Text>
              <Text style={styles.edgeSecondaryValue}>{bestToday}</Text>
            </View>
          </View>
        </View>

        {/* Arc bars */}
        <View style={styles.arcShifts}>
          <Text style={styles.sectionTitle}>ARC SHIFTS — 30 DAYS</Text>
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

        {/* Lifetime totals — flat, no card containers */}
        <View style={styles.totals}>
          <Text style={styles.sectionTitle}>LIFETIME</Text>
          <View style={styles.totalsRow}>
            <View style={styles.totalItem}>
              <Text style={styles.totalNum}>{history.filter(h => h.completed).length}</Text>
              <Text style={styles.totalLbl}>SESSIONS</Text>
            </View>
            <View style={styles.totalDivider} />
            <View style={styles.totalItem}>
              <Text style={styles.totalNum}>{history.reduce((s, h) => s + h.totalReps, 0)}</Text>
              <Text style={styles.totalLbl}>TOTAL REPS</Text>
            </View>
            <View style={styles.totalDivider} />
            <View style={styles.totalItem}>
              <Text style={styles.totalNum}>
                {Math.floor(history.reduce((s, h) => s + h.durationSeconds, 0) / 60)}
              </Text>
              <Text style={styles.totalLbl}>MINUTES</Text>
            </View>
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
    gap: 0,
  },

  header: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 24,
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
    marginBottom: 24,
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

  /* Insight — no card */
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 28,
  },
  insightRule: {
    width: 2,
    backgroundColor: Colors.border,
    borderRadius: 1,
    marginTop: 2,
    alignSelf: 'stretch',
  },
  insightText: {
    flex: 1,
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    lineHeight: 21,
  },

  /* Edge section */
  edgeSection: {
    gap: 12,
    marginBottom: 28,
  },
  edgeSectionLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    letterSpacing: 2.5,
    color: Colors.stoneGrey,
  },
  edgeLayout: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  /* Dominant edge */
  edgePrimary: {
    flex: 2,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  edgePrimaryAccent: {
    width: 3,
    backgroundColor: Colors.arenaGold,
  },
  edgePrimaryContent: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 4,
  },
  edgePrimaryLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 8,
    letterSpacing: 1.8,
    color: Colors.stoneGrey,
  },
  edgePrimaryValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 20,
    color: Colors.white,
    letterSpacing: 1,
  },
  /* Subordinate edge — smaller */
  edgeSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 2,
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 4,
    justifyContent: 'center',
  },
  edgeSecondaryLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 8,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  edgeSecondaryValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 14,
    color: Colors.stoneGrey,
    letterSpacing: 0.5,
  },

  /* Arc bars */
  arcShifts: {
    gap: 14,
    marginBottom: 28,
  },
  sectionTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    letterSpacing: 2.5,
    color: Colors.stoneGrey,
  },
  bars: {
    gap: 16,
  },

  /* Lifetime totals */
  totals: {
    gap: 12,
  },
  totalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 16,
  },
  totalItem: {
    flex: 1,
    gap: 4,
  },
  totalDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
    marginHorizontal: 12,
  },
  totalNum: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 26,
    color: Colors.white,
    lineHeight: 26,
  },
  totalLbl: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 8,
    letterSpacing: 1.8,
    color: Colors.stoneGrey,
  },
});
