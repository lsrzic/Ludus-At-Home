import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { useGetCoachBrief, useGetPerformanceArc } from '@workspace/api-client-react';
import type { PerformanceArc } from '@workspace/api-client-react';
import { DimensionValue, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, getTopPad, getBotPad } from '@/constants/spacing';
import BottomNav from '@/components/BottomNav';
import { useUser } from '@/context/UserContext';
import {
  calculate30DayActivity,
  calculateLongestStreak,
} from '@/utils/readiness';


function getTodayFocus(arc: PerformanceArc): [string, string] {
  const recovery = arc.recovery.value;
  const engine = arc.engine.value;
  const consistency = arc.consistency.value;
  const power = arc.power.value;
  const mobility = arc.mobility.value;
  const axes = { recovery, engine, consistency, power } as const;
  const lowest = (Object.keys(axes) as Array<keyof typeof axes>).reduce(
    (a, b) => axes[a] < axes[b] ? a : b
  );

  let primary: string;
  if (lowest === 'recovery') primary = recovery < 55 ? 'Active Recovery' : 'Conditioning';
  else if (lowest === 'engine') primary = 'Conditioning';
  else if (lowest === 'consistency') primary = 'Conditioning';
  else primary = 'Strength';

  let secondary: string;
  if (mobility < 60) secondary = 'Mobility Flow';
  else if (recovery < 65) secondary = 'Active Recovery';
  else if (engine < 70) secondary = 'Conditioning';
  else secondary = 'Strength';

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

  const lastNamedSet = completed
    .slice()
    .reverse()
    .find(h => h.workoutSetName);
  if (lastNamedSet?.workoutSetName) {
    wins.push(`Latest set: "${lastNamedSet.workoutSetName}".`);
  }

  return wins;
}

type CellState = 'empty' | 'active' | 'activeStreak' | 'frozen';

function HeatmapCell({ state }: { state: CellState }) {
  if (state === 'activeStreak') {
    return <View style={[heatmapStyles.cell, heatmapStyles.cellActiveStreak]} />;
  }
  if (state === 'active') {
    return <View style={[heatmapStyles.cell, heatmapStyles.cellActive]} />;
  }
  if (state === 'frozen') {
    return (
      <View style={[heatmapStyles.cell, heatmapStyles.cellFrozen]}>
        <Feather name="shield" size={6} color={Colors.gold} />
      </View>
    );
  }
  return <View style={[heatmapStyles.cell, heatmapStyles.cellEmpty]} />;
}

const heatmapStyles = StyleSheet.create({
  cell: {
    width: 10,
    height: 10,
    borderRadius: 2,
    margin: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellEmpty: {
    backgroundColor: Colors.glass.whiteFill,
  },
  cellActive: {
    backgroundColor: Colors.gold,
    opacity: 0.7,
  },
  cellActiveStreak: {
    backgroundColor: Colors.gold,
  },
  cellFrozen: {
    backgroundColor: 'rgba(255,192,3,0.10)',
    borderWidth: 1,
    borderColor: Colors.gold_border,
  },
});

function isoDayOffset(offset: number): string {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString().slice(0, 10);
}

function Heatmap({
  activity,
  currentStreak,
  frozenDates,
}: {
  activity: boolean[];
  currentStreak: number;
  frozenDates: string[];
}) {
  const frozenSet = new Set(frozenDates);
  // activity[0] is 29 days ago, activity[29] is today.
  const cells: CellState[] = activity.map((active, idx) => {
    const offset = activity.length - 1 - idx;
    const iso = isoDayOffset(offset);
    if (active) {
      const inStreak = idx >= activity.length - currentStreak;
      return inStreak ? 'activeStreak' : 'active';
    }
    if (frozenSet.has(iso)) return 'frozen';
    return 'empty';
  });

  const rows: CellState[][] = [];
  for (let row = 0; row < 5; row++) {
    rows.push(cells.slice(row * 6, row * 6 + 6));
  }

  return (
    <View style={{ flexDirection: 'column', gap: 0 }}>
      {rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: 'row' }}>
          {row.map((state, ci) => (
            <HeatmapCell key={ci} state={state} />
          ))}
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
        backgroundColor: Colors.glass.whiteFill,
        marginBottom: 6,
      }}
    />
  );
}

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { profile, history, streak, freezesAvailable, frozenDates } = useUser();

  // Performance Arc is computed server-side from all historical sessions
  // (including imports), keeping the same coach-engine values that drive
  // workout difficulty/focus selection.
  const arcQuery = useGetPerformanceArc();
  const fallbackArc: PerformanceArc = {
    power: { value: 0, trend: 'flat' },
    engine: { value: 0, trend: 'flat' },
    recovery: { value: 0, trend: 'flat' },
    consistency: { value: 0, trend: 'flat' },
    mobility: { value: 0, trend: 'flat' },
  };
  const arc = arcQuery.data ?? fallbackArc;
  const activity = calculate30DayActivity(history);
  const longestStreak = calculateLongestStreak(history);

  const completedSessions = history.filter(h => h.completed).length;
  const totalReps = history.reduce((s, h) => s + h.totalReps, 0);
  const avgDuration = completedSessions > 0
    ? Math.round(history.filter(h => h.completed).reduce((s, h) => s + h.durationSeconds, 0) / completedSessions / 60)
    : 0;

  const [primaryFocus, secondaryFocus] = getTodayFocus(arc);
  const recentWins = getRecentWins(history, streak);

  const briefQuery = useGetCoachBrief();
  const insight = briefQuery.data?.text ?? null;
  const insightLoading = briefQuery.isLoading;

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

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
        colors={Colors.gradient.arenaScrim}
        locations={[0, 0.25, 0.5, 0.72, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text
            style={styles.title}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            PERFORMANCE ARC
          </Text>
        </View>

        {/* Streak hero + sub-stats */}
        <View style={styles.heroSection}>
          <View style={styles.streakHeroRow}>
            <Feather name="zap" size={26} color={Colors.gold} />
            <Text style={styles.streakHero}>
              {streak}-DAY STREAK
            </Text>
          </View>
          {freezesAvailable > 0 && (
            <View style={styles.freezeBadge} accessibilityLabel={`${freezesAvailable} rest-day pass available`}>
              <Feather name="shield" size={12} color={Colors.gold} />
              <Text style={styles.freezeBadgeText}>
                {freezesAvailable} REST-DAY PASS{freezesAvailable === 1 ? '' : 'ES'} BANKED
              </Text>
            </View>
          )}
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
            <Heatmap activity={activity} currentStreak={streak} frozenDates={frozenDates} />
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
              <Text style={styles.coachInsight} numberOfLines={5} ellipsizeMode="tail">
                {insight || fallbackInsight}
              </Text>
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
                  <Text style={styles.winText} numberOfLines={3} ellipsizeMode="tail">{win}</Text>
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
                <Text style={styles.focusCardValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                  {primaryFocus}
                </Text>
              </View>
            </View>
            <View style={styles.focusCardSecondary}>
              <Text style={styles.focusCardLabel}>ALSO</Text>
              <Text style={styles.focusCardValueSmall} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {secondaryFocus}
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  scroll: {
    paddingHorizontal: H_PAD,
    gap: 0,
  },

  /* Header */
  header: {
    marginBottom: 20,
  },
  title: {
    ...Typography.heading,
    color: Colors.white,
  },

  /* Streak hero */
  heroSection: {
    marginBottom: 28,
    gap: 16,
  },
  streakHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  streakHero: {
    ...Typography.statHero,
    color: Colors.gold,
    lineHeight: 40,
  },
  freezeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold_border,
    backgroundColor: 'rgba(255,192,3,0.06)',
  },
  freezeBadgeText: {
    ...Typography.label,
    color: Colors.gold,
    fontSize: 10,
    letterSpacing: 1.4,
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
    ...Typography.statValue,
    color: Colors.white,
    lineHeight: 26,
  },
  statLabel: {
    ...Typography.labelTracked,
    color: Colors.muted,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.divider,
  },

  /* Heatmap card */
  heatmapCard: {
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: CARD_RADIUS,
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
    ...Typography.statMedium,
    color: Colors.gold,
  },
  streakStatLabel: {
    ...Typography.labelLoose,
    color: Colors.muted,
    textTransform: 'uppercase',
  },
  streakStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.divider,
  },

  /* Coach card */
  coachCard: {
    flexDirection: 'row',
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.gold_border,
    borderRadius: CARD_RADIUS,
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
    ...Typography.label,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  coachInsight: {
    ...Typography.bodyDetail,
    color: Colors.glass.whiteSkeleton,
    lineHeight: 22,
  },

  /* Section */
  section: {
    gap: 12,
    marginBottom: 24,
  },
  sectionTitle: {
    ...Typography.label,
    color: Colors.muted,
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
    ...Typography.bodyDetail,
    color: Colors.gold,
    lineHeight: 22,
  },
  winText: {
    flex: 1,
    ...Typography.bodyDetail,
    color: Colors.glass.whiteDim,
    lineHeight: 22,
  },
  emptyWins: {
    ...Typography.bodyDetail,
    color: Colors.muted,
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
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: CARD_RADIUS,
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
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: CARD_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 4,
    justifyContent: 'center',
  },
  focusCardLabel: {
    ...Typography.label,
    color: Colors.muted,
    textTransform: 'uppercase',
  },
  focusCardValue: {
    ...Typography.focusValue,
    color: Colors.white,
  },
  focusCardValueSmall: {
    ...Typography.focusValueSm,
    color: Colors.white,
  },
});
