import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { DimensionValue, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontFamily, Typography } from '@/constants/typography';
import { useUser } from '@/context/UserContext';
import {
  calculate30DayActivity,
  calculateLongestStreak,
  calculatePerformanceArc,
} from '@/utils/readiness';

const MUTED = 'rgba(255,255,255,0.42)';
const DIVIDER = 'rgba(255,255,255,0.12)';
const GOLD_DIM = 'rgba(255,192,3,0.18)';
const GOLD_GLOW = 'rgba(255,192,3,0.42)';

function getApiBaseUrl(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return 'http://localhost:8080';
}

function getTodayFocus(metrics: ReturnType<typeof calculatePerformanceArc>): [string, string] {
  const lowest = (['recovery', 'engine', 'consistency', 'power'] as const).reduce(
    (a, b) => metrics[a] < metrics[b] ? a : b
  );

  let primary: string;
  if (lowest === 'recovery') {
    primary = metrics.recovery < 55 ? 'Active Recovery' : 'Conditioning';
  } else if (lowest === 'engine') {
    primary = 'Conditioning';
  } else if (lowest === 'consistency') {
    primary = 'Conditioning';
  } else {
    primary = 'Strength';
  }

  let secondary: string;
  if (metrics.mobility < 60) {
    secondary = 'Mobility Flow';
  } else if (metrics.recovery < 65) {
    secondary = 'Active Recovery';
  } else if (metrics.engine < 70) {
    secondary = 'Conditioning';
  } else {
    secondary = 'Strength';
  }

  if (secondary === primary) {
    secondary = primary === 'Conditioning' ? 'Mobility Flow' : 'Conditioning';
  }

  return [primary, secondary];
}

function getRecentWins(history: import('@/context/UserContext').WorkoutHistoryEntry[], streak: number): string[] {
  const wins: string[] = [];
  const completed = history.filter(h => h.completed);

  if (streak >= 7) wins.push(`${streak}-day training streak — serious consistency.`);
  else if (streak >= 3) wins.push(`${streak} days in a row — momentum is building.`);

  if (completed.length >= 10) {
    const last10 = completed.slice(-10);
    const prev10 = completed.slice(-20, -10);
    if (prev10.length > 0) {
      const lastVol = last10.reduce((s, h) => s + h.totalReps, 0);
      const prevVol = prev10.reduce((s, h) => s + h.totalReps, 0);
      const ratio = prevVol > 0 ? lastVol / prevVol : 1;
      if (ratio >= 1.1) wins.push(`Volume up ${Math.round((ratio - 1) * 100)}% over last 10 sessions.`);
    }
  }

  const last30Days = history.filter(h => h.completed && Date.now() - h.date < 30 * 86400000);
  if (last30Days.length >= 12) wins.push(`${last30Days.length} sessions this month — well above average.`);
  else if (last30Days.length >= 8) wins.push(`${last30Days.length} sessions this month — strong output.`);

  return wins;
}

function HeatmapCell({ active, inStreak }: { active: boolean; inStreak: boolean }) {
  if (active && inStreak) {
    return (
      <View style={[heatmapStyles.cell, heatmapStyles.cellActiveStreak]} />
    );
  }
  if (active) {
    return <View style={[heatmapStyles.cell, heatmapStyles.cellActive]} />;
  }
  return <View style={[heatmapStyles.cell, heatmapStyles.cellEmpty]} />;
}

const heatmapStyles = StyleSheet.create({
  cell: {
    width: 10,
    height: 10,
    borderRadius: 2,
    margin: 2,
  },
  cellEmpty: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  cellActive: {
    backgroundColor: Colors.gold,
    opacity: 0.7,
  },
  cellActiveStreak: {
    backgroundColor: Colors.gold,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
    elevation: 3,
  },
});

function Heatmap({ activity, currentStreak }: { activity: boolean[]; currentStreak: number }) {
  const streakStart = activity.length - currentStreak;
  const rows: boolean[][] = [];
  for (let row = 0; row < 5; row++) {
    rows.push(activity.slice(row * 6, row * 6 + 6));
  }

  return (
    <View style={{ flexDirection: 'column', gap: 0 }}>
      {rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: 'row' }}>
          {row.map((active, ci) => {
            const idx = ri * 6 + ci;
            const inStreak = active && idx >= streakStart;
            return <HeatmapCell key={ci} active={active} inStreak={inStreak} />;
          })}
        </View>
      ))}
    </View>
  );
}

function SkeletonLine({ width, height = 14 }: { width: DimensionValue; height?: number }) {
  return (
    <View
      style={{
        width,
        height,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.10)',
        marginBottom: 6,
      }}
    />
  );
}

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { profile, history, streak } = useUser();

  const metrics = calculatePerformanceArc(history);
  const activity = calculate30DayActivity(history);
  const longestStreak = calculateLongestStreak(history);

  const completedSessions = history.filter(h => h.completed).length;
  const totalReps = history.reduce((s, h) => s + h.totalReps, 0);
  const avgDuration = completedSessions > 0
    ? Math.round(history.filter(h => h.completed).reduce((s, h) => s + h.durationSeconds, 0) / completedSessions / 60)
    : 0;

  const [primaryFocus, secondaryFocus] = getTodayFocus(metrics);
  const recentWins = getRecentWins(history, streak);

  const [insight, setInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchInsight = async () => {
      try {
        const sessions = history.filter(h => h.completed).slice(-30).map(h => ({
          date: h.date,
          totalReps: h.totalReps,
          durationSeconds: h.durationSeconds,
          goal: h.goal,
          feedback: h.feedback,
        }));
        const base = getApiBaseUrl();
        const res = await fetch(`${base}/api/coach-insight`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessions,
            streak,
            goal: profile?.primaryGoal || profile?.goal || '',
          }),
        });
        if (!cancelled && res.ok) {
          const data = await res.json();
          setInsight(data.insight || null);
        }
      } catch {
        // fallback handled below
      } finally {
        if (!cancelled) setInsightLoading(false);
      }
    };
    fetchInsight();
    return () => { cancelled = true; };
  }, [history.length, streak]);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const fallbackInsight = 'You\'re putting in the work — consistency is the foundation everything else gets built on. Keep showing up and the results will follow.';

  return (
    <View style={styles.root}>
      <Image
        source={require('@/assets/images/hero-weights.png')}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        contentPosition="center"
      />
      <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />
      <LinearGradient
        colors={[
          'rgba(14,14,14,0.52)',
          'rgba(14,14,14,0.68)',
          'rgba(14,14,14,0.90)',
          'rgba(14,14,14,0.98)',
          'rgba(14,14,14,1.0)',
        ]}
        locations={[0, 0.25, 0.5, 0.72, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 8, paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Feather name="arrow-left" size={22} color={MUTED} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.title}>PERFORMANCE ARC</Text>
          </View>
        </View>

        {/* Streak hero + sub-stats */}
        <View style={styles.heroSection}>
          <Text style={styles.streakHero}>
            🔥 {streak}-DAY STREAK
          </Text>
          <View style={styles.statsRow}>
            {[
              { val: completedSessions, lbl: 'SESSIONS' },
              { val: totalReps,         lbl: 'TOTAL REPS' },
              { val: `${avgDuration}m`, lbl: 'AVG DURATION' },
            ].map((s, i) => (
              <React.Fragment key={i}>
                {i > 0 && <View style={styles.statDivider} />}
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{s.val}</Text>
                  <Text style={styles.statLabel}>{s.lbl}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* 30-day heatmap */}
        <View style={styles.heatmapCard}>
          <Text style={styles.sectionTitle}>30-DAY ACTIVITY</Text>
          <View style={styles.heatmapWrapper}>
            <Heatmap activity={activity} currentStreak={streak} />
          </View>
          <View style={styles.streakStats}>
            <View style={styles.streakStat}>
              <Text style={styles.streakStatValue}>{longestStreak}</Text>
              <Text style={styles.streakStatLabel}>LONGEST STREAK</Text>
            </View>
            <View style={styles.streakStatDivider} />
            <View style={styles.streakStat}>
              <Text style={styles.streakStatValue}>{streak}</Text>
              <Text style={styles.streakStatLabel}>CURRENT STREAK</Text>
            </View>
          </View>
        </View>

        {/* Coach L insight card */}
        <View style={styles.coachCard}>
          <View style={styles.coachAccent} />
          <View style={styles.coachContent}>
            <Text style={styles.coachLabel}>COACH L</Text>
            {insightLoading ? (
              <View style={{ gap: 4, paddingTop: 4 }}>
                <SkeletonLine width="100%" />
                <SkeletonLine width="85%" />
                <SkeletonLine width="70%" />
              </View>
            ) : (
              <Text style={styles.coachInsight}>{insight || fallbackInsight}</Text>
            )}
          </View>
        </View>

        {/* Recent wins */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>RECENT WINS</Text>
          {recentWins.length > 0 ? (
            <View style={styles.winsList}>
              {recentWins.map((win, i) => (
                <View key={i} style={styles.winRow}>
                  <Text style={styles.winBullet}>—</Text>
                  <Text style={styles.winText}>{win}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyWins}>Keep pushing — no new PRs yet this cycle.</Text>
          )}
        </View>

        {/* Today's focus */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TODAY'S FOCUS</Text>
          <View style={styles.focusRow}>
            <View style={styles.focusCardPrimary}>
              <View style={styles.focusAccent} />
              <View style={styles.focusCardContent}>
                <Text style={styles.focusCardLabel}>PRIMARY</Text>
                <Text style={styles.focusCardValue}>{primaryFocus}</Text>
              </View>
            </View>
            <View style={styles.focusCardSecondary}>
              <Text style={styles.focusCardLabel}>ALSO</Text>
              <Text style={styles.focusCardValueSmall}>{secondaryFocus}</Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  scroll: {
    paddingHorizontal: 22,
    gap: 0,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  back: {
    padding: 4,
    marginTop: 6,
  },
  headerText: {
    flex: 1,
    gap: 6,
  },
  title: {
    ...Typography.heading,
    color: Colors.white,
    lineHeight: 56,
  },

  /* Streak hero */
  heroSection: {
    marginBottom: 28,
    gap: 16,
  },
  streakHero: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 36,
    color: Colors.gold,
    letterSpacing: 1,
    lineHeight: 40,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    flexWrap: 'wrap',
  },
  statItem: {
    gap: 4,
  },
  statValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 24,
    color: Colors.white,
    lineHeight: 26,
  },
  statLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    color: MUTED,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: DIVIDER,
  },

  /* Heatmap card */
  heatmapCard: {
    backgroundColor: 'rgba(26,26,26,0.70)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 6,
    padding: 16,
    marginBottom: 16,
    gap: 14,
  },
  heatmapWrapper: {
    alignItems: 'center',
  },
  streakStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingTop: 4,
  },
  streakStat: {
    alignItems: 'center',
    gap: 3,
  },
  streakStatValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 28,
    color: Colors.gold,
    lineHeight: 30,
  },
  streakStatLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 8,
    color: MUTED,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  streakStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: DIVIDER,
  },

  /* Coach card */
  coachCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(26,26,26,0.80)',
    borderWidth: 1,
    borderColor: 'rgba(255,192,3,0.20)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 20,
  },
  coachAccent: {
    width: 3,
    backgroundColor: Colors.gold,
  },
  coachContent: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 8,
  },
  coachLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 2.5,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  coachInsight: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 14,
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 22,
  },

  /* Section */
  section: {
    gap: 12,
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 2.5,
    color: MUTED,
    textTransform: 'uppercase',
  },

  /* Recent wins */
  winsList: {
    gap: 10,
  },
  winRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  winBullet: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    color: Colors.gold,
    lineHeight: 22,
  },
  winText: {
    flex: 1,
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 22,
  },
  emptyWins: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 14,
    color: MUTED,
    fontStyle: 'italic',
  },

  /* Today's focus */
  focusRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'stretch',
  },
  focusCardPrimary: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: 'rgba(26,26,26,0.70)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  focusAccent: {
    width: 3,
    backgroundColor: Colors.gold,
  },
  focusCardContent: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 4,
  },
  focusCardSecondary: {
    flex: 1,
    backgroundColor: 'rgba(26,26,26,0.70)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 4,
    justifyContent: 'center',
  },
  focusCardLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 2.5,
    color: MUTED,
    textTransform: 'uppercase',
  },
  focusCardValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  focusCardValueSmall: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    color: Colors.white,
    letterSpacing: 0.5,
  },
});
