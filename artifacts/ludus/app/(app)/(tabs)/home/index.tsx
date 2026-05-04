import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, Radius, Spacing, getTopPad, getBotPad } from '@/constants/spacing';
import CoachChatSheet from '@/components/CoachChatSheet';
import FreezeNoteSheet from '@/components/FreezeNoteSheet';
import GlassPanel from '@/components/GlassPanel';
import GoldButton from '@/components/GoldButton';
import { PinnedCTA } from '@/components/layout/Layout';
import { workoutCopy } from '@/lib/labels';
import { useUser } from '@/context/UserContext';
import {
  useGetWeekPlan,
  useGetReadiness,
  useGetCoachBrief,
  useGetTodayWorkout,
} from '@workspace/api-client-react';

function readinessStatusLabel(score: number): string {
  if (score >= 85) return 'PEAK';
  if (score >= 70) return 'SHARP';
  if (score >= 50) return 'STEADY';
  if (score >= 30) return 'MEASURED';
  return 'RECOVERY';
}

const PROTOCOLS = [
  {
    id: 'all-round',
    type: 'All-Round',
    tag: 'FULL BODY',
    duration: '42 MIN',
    level: 'ADVANCED',
    gradientColors: ['#3A2A10', '#1A1408', '#111111'] as const,
    accentColor: Colors.accent,
    featured: true,
    focus: 'mixed',
  },
  {
    id: 'strength',
    type: 'Strength',
    tag: 'UPPER BODY',
    duration: '38 MIN',
    level: 'HARD',
    gradientColors: ['#1A1F2E', '#0F1318', '#111111'] as const,
    accentColor: '#5A7FA8',
    featured: false,
    focus: 'strength',
  },
  {
    id: 'conditioning',
    type: 'Conditioning',
    tag: 'CARDIO',
    duration: '25 MIN',
    level: 'INTENSE',
    gradientColors: ['#2A1515', '#180E0E', '#111111'] as const,
    accentColor: '#A85A5A',
    featured: false,
    focus: 'conditioning',
  },
  {
    id: 'lower',
    type: 'Lower Body',
    tag: 'LEGS + CORE',
    duration: '35 MIN',
    level: 'MODERATE',
    gradientColors: ['#181F18', '#0F150F', '#111111'] as const,
    accentColor: '#5A8A5A',
    featured: false,
    focus: 'lower',
  },
];

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    profile,
    history,
    streak,
    streakError,
    freezesAvailable,
    showFirstFreezeNote,
    dismissFirstFreezeNote,
  } = useUser();

  const readinessQuery = useGetReadiness();
  const readiness = readinessQuery.data ?? { score: 0, status: '', statusColor: '', delta: 0 };

  const todayWorkoutQuery = useGetTodayWorkout();
  const briefQuery = useGetCoachBrief();
  const brief = briefQuery.data?.text ?? null;

  const weekPlanQuery = useGetWeekPlan();
  const weekDays = weekPlanQuery.data?.days ?? [];
  const todayIso = new Date().toISOString().slice(0, 10);

  const now = Date.now();
  const dayMs = 86400000;
  const weeklyVolume = useMemo(
    () => history.filter(h => h.date > now - 7 * dayMs && h.completed).length,
    [history]
  );

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

  const [chatOpen, setChatOpen] = useState(false);
  const protocolScales = useRef(PROTOCOLS.map(() => new Animated.Value(1))).current;

  const displayName = profile?.name ?? 'Athlete';
  const readinessScore = readiness.score || 0;
  const readinessDelta = readiness.delta ?? 0;
  const statusLabel = readinessStatusLabel(readinessScore);
  const isReadinessReady = !readinessQuery.isLoading && !readinessQuery.isError;

  function handleProtocolPressIn(idx: number) {
    Animated.spring(protocolScales[idx], { toValue: 0.96, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  }
  function handleProtocolPressOut(idx: number) {
    Animated.spring(protocolScales[idx], { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }).start();
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: Spacing.xxl + 120 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Header ── */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push('/profile')}
            style={styles.logoMark}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
          >
            <Text style={styles.logoL}>L</Text>
            <View style={styles.logoWords}>
              <Text style={styles.logoTop}>LUDUS</Text>
              <Text style={styles.logoSub}>AT HOME</Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => router.navigate('/progress' as never)}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="View progress"
          >
            <Feather name="bell" size={22} color={Colors.muted} />
          </Pressable>
        </View>

        {/* ── Greeting ── */}
        <View style={styles.greeting}>
          <Text style={styles.greetingSub}>Welcome back, {displayName}</Text>
          <Text style={styles.greetingMain}>Let's Train</Text>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          {/* Readiness */}
          <GlassPanel style={styles.statCard} intensity={20} fill="rgba(19,23,29,0.82)" borderRadius={Radius.lg}>
            <View style={styles.statTop}>
              {readinessQuery.isLoading ? (
                <ActivityIndicator size="small" color={Colors.accent} />
              ) : (
                <>
                  <Text style={styles.statValue}>{readinessScore}</Text>
                  {readinessDelta !== 0 && (
                    <Text style={[styles.statDelta, { color: readinessDelta > 0 ? '#5AAA7A' : Colors.danger }]}>
                      {readinessDelta > 0 ? '↑' : '↓'}{Math.abs(readinessDelta)}
                    </Text>
                  )}
                </>
              )}
            </View>
            <Text style={styles.statLabel}>READINESS</Text>
            <Text style={[styles.statSub, { color: Colors.accent }]}>
              {isReadinessReady ? statusLabel : '—'}
            </Text>
          </GlassPanel>

          {/* Streak */}
          <GlassPanel style={styles.statCard} intensity={20} fill="rgba(19,23,29,0.82)" borderRadius={Radius.lg}>
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{streakError ? '—' : String(streak)}</Text>
            </View>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statSub}>DAYS</Text>
          </GlassPanel>

          {/* Weekly Volume */}
          <GlassPanel style={styles.statCard} intensity={20} fill="rgba(19,23,29,0.82)" borderRadius={Radius.lg}>
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{weeklyVolume}</Text>
            </View>
            <Text style={styles.statLabel}>WEEKLY VOL</Text>
            <Text style={styles.statSub}>SESSIONS</Text>
          </GlassPanel>
        </View>

        {/* ── Coach L brief (compact) ── */}
        {brief ? (
          <Pressable
            onPress={() => setChatOpen(true)}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Open chat with Coach L"
          >
            <GlassPanel style={styles.briefCard} intensity={18} fill="rgba(14,14,18,0.80)" borderRadius={Radius.lg} showTopHighlight={false}>
              <View style={styles.briefRow}>
                <Text style={styles.briefLabel}>Coach L</Text>
                <Text style={styles.briefText} numberOfLines={2}>{brief}</Text>
                <Feather name="chevron-right" size={14} color={Colors.purple} style={{ marginTop: 1 }} />
              </View>
            </GlassPanel>
          </Pressable>
        ) : null}

        {/* ── Protocols Grid ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>PROTOCOLS</Text>
          <Pressable onPress={() => router.navigate('/generate' as never)}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        <View style={styles.protocolsGrid}>
          {PROTOCOLS.map((p, idx) => (
            <Pressable
              key={p.id}
              onPressIn={() => handleProtocolPressIn(idx)}
              onPressOut={() => handleProtocolPressOut(idx)}
              onPress={() => router.navigate('/generate' as never)}
              accessibilityRole="button"
              accessibilityLabel={`${p.type} workout — ${p.tag}`}
            >
              <Animated.View style={[styles.protocolCard, { transform: [{ scale: protocolScales[idx] }] }]}>
                <LinearGradient
                  colors={p.gradientColors}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
                {/* Accent top line */}
                <View style={[styles.cardAccentLine, { backgroundColor: p.accentColor }]} />
                {/* READY badge */}
                {p.featured && (
                  <View style={styles.cardBadgeWrap}>
                    <View style={styles.cardBadge}>
                      <Text style={styles.cardBadgeText}>READY</Text>
                    </View>
                  </View>
                )}
                {/* Footer */}
                <View style={styles.cardFooter}>
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.72)']}
                    style={StyleSheet.absoluteFillObject}
                  />
                  <Text style={styles.cardTag}>{p.tag}</Text>
                  <Text style={styles.cardType}>{p.type}</Text>
                  <View style={styles.cardMeta}>
                    <Text style={styles.cardMetaText}>{p.duration}</Text>
                    <Text style={styles.cardMetaDot}>·</Text>
                    <Text style={styles.cardMetaText}>{p.level}</Text>
                  </View>
                </View>
              </Animated.View>
            </Pressable>
          ))}
        </View>

        {/* ── Week Dots ── */}
        <View style={styles.dotsSection}>
          <View style={styles.dotsHeader}>
            <Text style={styles.dotsLabel}>THIS WEEK</Text>
            <Text style={styles.dotsStreak}>{streakError ? '' : `${streak} DAY STREAK`}</Text>
          </View>
          <View style={styles.dotsRow}>
            {DAY_LETTERS.map((letter, i) => {
              const dayData = weekDays[i];
              const isToday = dayData?.date === todayIso;
              const done = !!dayData?.completed;
              const isRest = !!dayData?.isRest;
              return (
                <View key={i} style={styles.dotCol}>
                  <View style={[
                    styles.dot,
                    done ? styles.dotFilled : styles.dotEmpty,
                    isRest && styles.dotRest,
                    isToday && (done ? styles.dotTodayFilled : styles.dotTodayEmpty),
                  ]} />
                  <Text style={[styles.dotLabel, isToday && styles.dotLabelToday]}>{letter}</Text>
                </View>
              );
            })}
          </View>
        </View>

      </ScrollView>

      <PinnedCTA bottomInset={botPad}>
        <GoldButton
          label="ENTER THE ARENA"
          variant="primary"
          onPress={() => router.navigate('/generate' as never)}
        />
        <Pressable
          onPress={() => router.push('/my-workouts' as never)}
          style={({ pressed }) => [styles.savedSetLink, pressed && { opacity: 0.7 }]}
          accessibilityRole="button"
          accessibilityLabel="Pick a saved Set"
        >
          <Feather name="bookmark" size={13} color={Colors.muted} />
          <Text style={styles.savedSetText}>Or pick a saved set</Text>
        </Pressable>
      </PinnedCTA>

      <CoachChatSheet
        visible={chatOpen}
        onClose={() => setChatOpen(false)}
        seedMessage={brief}
      />

      <FreezeNoteSheet
        visible={showFirstFreezeNote}
        onDismiss={() => { void dismissFirstFreezeNote(); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#141414',
  },
  scroll: {
    paddingHorizontal: H_PAD,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  logoMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  logoL: {
    fontFamily: 'Georgia',
    fontSize: 30,
    fontWeight: '600',
    color: Colors.accent,
    lineHeight: 32,
    letterSpacing: -1,
  },
  logoWords: {
    flexDirection: 'column',
    gap: 1,
  },
  logoTop: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.ink,
    letterSpacing: 4,
    lineHeight: 14,
  },
  logoSub: {
    fontSize: 9,
    fontWeight: '400',
    color: Colors.muted,
    letterSpacing: 3,
    lineHeight: 11,
  },
  iconBtn: {
    padding: 8,
  },

  /* Greeting */
  greeting: {
    marginBottom: 24,
    gap: 4,
  },
  greetingSub: {
    fontSize: 14,
    fontWeight: '400',
    color: Colors.muted,
    letterSpacing: 0.1,
  },
  greetingMain: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.ink,
    letterSpacing: -0.5,
    lineHeight: 40,
  },

  /* Stats Row */
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: 14,
    gap: 4,
    overflow: 'hidden',
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.ink,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  statDelta: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 2,
    color: Colors.muted,
    marginTop: 4,
  },
  statSub: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.accent,
    letterSpacing: 1,
  },

  /* Coach L brief — compact single-line */
  briefCard: {
    borderRadius: Radius.lg,
    padding: 14,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.purpleDim,
  },
  briefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  briefLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.purple,
    letterSpacing: 0.5,
    minWidth: 52,
  },
  briefText: {
    flex: 1,
    fontSize: 12,
    color: Colors.glass.whiteStrong,
    lineHeight: 17,
  },

  /* Protocols */
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.ink,
    letterSpacing: 0.5,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.muted,
  },
  protocolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28,
  },
  protocolCard: {
    width: (350 - 12) / 2,
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  cardAccentLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    width: 28,
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  cardBadgeWrap: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  cardBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  cardBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#0A0A0A',
    letterSpacing: 1.5,
  },
  cardFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    paddingBottom: 16,
    gap: 3,
    overflow: 'hidden',
  },
  cardTag: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.55)',
  },
  cardType: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  cardMetaText: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
  },
  cardMetaDot: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
  },

  /* Week dots */
  dotsSection: {
    gap: 12,
  },
  dotsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dotsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
    letterSpacing: 1.5,
  },
  dotsStreak: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.accent,
    letterSpacing: 0.5,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dotCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotFilled: {
    backgroundColor: Colors.accent,
  },
  dotEmpty: {
    backgroundColor: '#2A2A2A',
    borderWidth: 1.5,
    borderColor: '#333333',
  },
  dotRest: {
    width: 10,
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.muted,
  },
  dotTodayFilled: {
    shadowColor: Colors.accent,
    shadowOpacity: 0.55,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  dotTodayEmpty: {
    borderColor: Colors.accent,
  },
  dotLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.muted,
    letterSpacing: 0.5,
  },
  dotLabelToday: {
    color: Colors.accent,
  },

  /* CTA area */
  savedSetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  savedSetText: {
    ...Typography.label,
    color: Colors.muted,
    letterSpacing: 1.6,
    fontSize: 11,
  },

  /* Inline states */
  inlineError: {
    ...Typography.label,
    color: Colors.muted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  inlineLoading: {
    ...Typography.label,
    color: Colors.inkDim,
    fontStyle: 'italic',
    marginTop: 2,
  },
});
