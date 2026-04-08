import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontFamily, Typography } from '@/constants/typography';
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
      duration: 1400,
      useNativeDriver: false,
    }).start();
  }, [value]);

  return (
    <View style={arcStyles.row}>
      <Text style={arcStyles.label}>{label}</Text>
      <View style={arcStyles.barTrack}>
        {/* Track background (dark glass trough) */}
        <View style={arcStyles.barBackground} />
        {/* Fill with gradient */}
        <Animated.View
          style={[
            arcStyles.barFillWrap,
            { width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
          ]}
        >
          <LinearGradient
            colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={arcStyles.barFillGradient}
          />
          {/* Glowing endpoint dot */}
          <View style={arcStyles.fillDot}>
            <View style={arcStyles.fillDotGlow} />
          </View>
        </Animated.View>
      </View>
      <View style={arcStyles.right}>
        <Text style={arcStyles.value}>{value}</Text>
        {diff !== 0 && (
          <Text style={[arcStyles.diff, { color: diff > 0 ? Colors.championGold : Colors.stoneGrey }]}>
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
    fontFamily: FontFamily.barlowBold,
    fontSize: 10,
    letterSpacing: 2,
    color: Colors.stoneGrey,
    width: 90,
  },
  barTrack: {
    flex: 1,
    height: 5,
    position: 'relative',
  },
  barBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  barFillWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    overflow: 'visible',
  },
  barFillGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 3,
  },
  fillDot: {
    position: 'absolute',
    right: -4,
    top: '50%',
    marginTop: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.championGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fillDotGlow: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.arenaGold,
    opacity: 0.3,
    position: 'absolute',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: 70,
    justifyContent: 'flex-end',
  },
  value: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    color: Colors.white,
  },
  diff: {
    fontFamily: FontFamily.barlowRegular,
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

  const completedSessions = history.filter(h => h.completed).length;
  const totalReps = history.reduce((s, h) => s + h.totalReps, 0);
  const totalMinutes = Math.floor(history.reduce((s, h) => s + h.durationSeconds, 0) / 60);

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

        {/* Summary stat cards */}
        <View style={styles.summaryRow}>
          {[
            { val: completedSessions, lbl: 'SESSIONS' },
            { val: totalReps,         lbl: 'TOTAL REPS' },
            { val: totalMinutes,      lbl: 'MINUTES' },
          ].map((s, i) => (
            <View key={i} style={styles.summaryCard}>
              <View style={styles.summaryShimmer} pointerEvents="none">
                <LinearGradient
                  colors={['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
              <Text style={styles.summaryNum}>{s.val}</Text>
              <Text style={styles.summaryLbl}>{s.lbl}</Text>
            </View>
          ))}
        </View>

        {/* Radar + score — glass panel */}
        <View style={styles.radarPanel}>
          <View style={styles.radarPanelShimmer} pointerEvents="none">
            <LinearGradient
              colors={['rgba(255,213,79,0.10)', 'rgba(255,213,79,0.0)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
          </View>
          <LinearGradient
            colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.radarPanelTopBorder}
          />
          <View style={styles.radarWrapper}>
            <RadarChart metrics={metrics} size={240} />
            <View style={styles.scoreOverlay}>
              <Text style={styles.totalScore}>{totalScore}</Text>
              <Text style={styles.scoreLabel}>/ 100</Text>
            </View>
          </View>
        </View>

        {/* Insight */}
        {readiness.score >= 70 && (
          <View style={styles.insight}>
            <LinearGradient
              colors={[Colors.championGold, Colors.arenaGold]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.insightRule}
            />
            <Text style={styles.insightText}>
              {readiness.score >= 85
                ? 'Momentum is high. Attendance and recovery are both strong. Keep pushing your engine.'
                : 'Consistency is building. Attendance is steady. Keep the recovery window tight.'}
            </Text>
          </View>
        )}

        {/* Edge section */}
        <View style={styles.edgeSection}>
          <Text style={styles.sectionTitle}>TODAY'S FOCUS</Text>
          <View style={styles.edgeLayout}>
            <View style={styles.edgePrimary}>
              <View style={styles.edgePrimaryShimmer} pointerEvents="none">
                <LinearGradient
                  colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
              <LinearGradient
                colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.edgePrimaryAccent}
              />
              <View style={styles.edgePrimaryContent}>
                <Text style={styles.edgePrimaryLabel}>TODAY'S EDGE</Text>
                <Text style={styles.edgePrimaryValue}>{primaryEdge}</Text>
              </View>
            </View>
            <View style={styles.edgeSecondary}>
              <View style={styles.edgeSecondaryShimmer} pointerEvents="none">
                <LinearGradient
                  colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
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
    marginBottom: 20,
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
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    color: Colors.white,
    letterSpacing: 2.5,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.stoneGrey,
  },

  /* Summary cards */
  summaryRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'rgba(10,7,2,0.90)',
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  summaryShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  summaryNum: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 26,
    color: Colors.white,
    lineHeight: 28,
  },
  summaryLbl: {
    ...Typography.labelSmall,
    color: Colors.stoneGrey,
  },

  /* Radar panel — glass */
  radarPanel: {
    backgroundColor: 'rgba(10,7,2,0.90)',
    borderWidth: 1,
    borderColor: Colors.glass.borderGlow,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 24,
  },
  radarPanelShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 50,
  },
  radarPanelTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  radarWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  scoreOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  totalScore: {
    ...Typography.statLarge,
    color: Colors.white,
    textShadowColor: 'rgba(255,192,3,0.20)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  scoreLabel: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    color: Colors.stoneGrey,
    letterSpacing: 1,
  },

  /* Insight */
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 24,
  },
  insightRule: {
    width: 2,
    borderRadius: 1,
    marginTop: 2,
    alignSelf: 'stretch',
    minHeight: 20,
  },
  insightText: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.stoneGrey,
  },

  /* Edge section */
  edgeSection: {
    gap: 12,
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 2.5,
    color: Colors.stoneGrey,
    textTransform: 'uppercase',
  },
  edgeLayout: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 6,
  },
  edgePrimary: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: 'rgba(10,7,2,0.90)',
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  edgePrimaryShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  edgePrimaryAccent: {
    width: 3,
  },
  edgePrimaryContent: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 4,
  },
  edgePrimaryLabel: {
    ...Typography.labelSmall,
    color: Colors.stoneGrey,
  },
  edgePrimaryValue: {
    ...Typography.statSmall,
    color: Colors.white,
  },
  edgeSecondary: {
    flex: 1,
    backgroundColor: 'rgba(10,7,2,0.90)',
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 4,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  edgeSecondaryShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 16,
  },
  edgeSecondaryLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 8,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  edgeSecondaryValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    color: Colors.stoneGrey,
    letterSpacing: 0.5,
  },

  /* Arc bars */
  arcShifts: {
    gap: 14,
    marginBottom: 24,
  },
  bars: {
    gap: 18,
  },
});
