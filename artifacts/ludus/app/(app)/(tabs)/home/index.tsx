import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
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
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, Radius, Spacing, getTopPad, getBotPad } from '@/constants/spacing';
import CoachChatSheet from '@/components/CoachChatSheet';
import FreezeNoteSheet from '@/components/FreezeNoteSheet';
import GlassPanel from '@/components/GlassPanel';
import GoldButton from '@/components/GoldButton';
import { PinnedCTA, SectionHeader, StatGrid } from '@/components/layout/Layout';
import Sparkline from '@/components/Sparkline';
import { workoutCopy } from '@/lib/labels';

// Direction B readiness band labels — quiet, data-led copy that
// replaces the legacy arena tiers on the home readiness card.
function readinessBandLabel(score: number): string {
  if (score >= 85) return 'Elite';
  if (score >= 70) return 'Optimal';
  if (score >= 55) return 'Steady';
  if (score >= 40) return 'Build';
  return 'Recovery';
}
import { useUser } from '@/context/UserContext';
import {
  useGetWeekPlan,
  useGetReadiness,
  useGetReadinessHistory,
  useGetCoachBrief,
  useGetTodayWorkout,
} from '@workspace/api-client-react';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const RING_SIZE = 132;
const RING_STROKE = 8;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_C = 2 * Math.PI * RING_RADIUS;

function ReadinessRingSmall({ value }: { value: number }) {
  const dash = (Math.max(0, Math.min(100, value)) / 100) * RING_C;
  return (
    <Svg width={RING_SIZE} height={RING_SIZE}>
      <Circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={RING_RADIUS}
        stroke={Colors.border}
        strokeWidth={RING_STROKE}
        fill="none"
      />
      <Circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={RING_RADIUS}
        stroke={Colors.accent}
        strokeWidth={RING_STROKE}
        fill="none"
        strokeDasharray={`${dash} ${RING_C}`}
        strokeLinecap="round"
        rotation="-90"
        origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
      />
    </Svg>
  );
}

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

  // Server-driven readiness — same coach engine that powers session generation,
  // so what the user sees here matches what their workout is actually tuned to.
  const readinessQuery = useGetReadiness();
  const readiness = readinessQuery.data ?? { score: 0, status: '', statusColor: '', delta: 0 };

  // 7-day readiness history — drives the sparkline trend curve.
  const historyQuery = useGetReadinessHistory();
  const sparkData = useMemo(() => {
    if (historyQuery.isError || historyQuery.isLoading) return null;
    const scores = historyQuery.data?.scores;
    if (scores && scores.length >= 2) return scores;
    // Flat line at the current score if only 1 data point.
    const score = readiness.score || 0;
    return Array(7).fill(score) as number[];
  }, [historyQuery.data, historyQuery.isError, historyQuery.isLoading, readiness.score]);

  // Server picks today's planned workout (focus + estimated minutes), so the
  // home tile, the generate screen, and the workout player all agree.
  const todayWorkoutQuery = useGetTodayWorkout();
  const workout = workoutCopy(
    todayWorkoutQuery.data?.focus ?? profile?.goal,
    todayWorkoutQuery.data?.estimatedMinutes ?? 35,
  );

  // Daily Coach L brief — AI-generated server-side, cached per user/day.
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

  const cardScale = useRef(new Animated.Value(1)).current;
  const [chatOpen, setChatOpen] = useState(false);

  const handleCardPressIn = () => {
    Animated.spring(cardScale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  };

  const handleCardPressOut = () => {
    Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }).start();
  };

  const displayName = profile?.name ?? 'Athlete';
  const tierLabel = readinessBandLabel(readiness.score || 0);
  const readinessDelta = readiness.delta ?? 0;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: Spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Top Bar ── */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.push('/profile')}
            style={({ pressed }) => [styles.avatarCircle, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            hitSlop={8}
          >
            <Text style={styles.avatarMonogram}>
              {displayName.charAt(0)}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.navigate('/progress' as never)}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Open progress"
          >
            <Feather name="bar-chart-2" size={22} color={Colors.muted} />
          </Pressable>
        </View>

        {/* ── Greeting ── */}
        <View style={styles.greeting}>
          <Text style={styles.greetingHello}>Good morning, {displayName}</Text>
          <Text
            style={styles.greetingHeadline}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {readiness.score >= 80
              ? "You're primed today."
              : readiness.score >= 60
                ? 'Steady — let\u2019s build.'
                : 'Recover smart today.'}
          </Text>
        </View>

        {/* ── Readiness ring card (replaces the photo-scrim hero) ── */}
        <GlassPanel style={styles.readinessCard} intensity={28} fill="rgba(19,23,29,0.80)" borderRadius={CARD_RADIUS}>
          <View style={styles.ringWrap}>
            <ReadinessRingSmall value={readiness.score || 0} />
            <View style={styles.ringCenter} pointerEvents="none">
              {readinessQuery.isLoading ? (
                <ActivityIndicator size="small" color={Colors.accent} />
              ) : (
                <>
                  <Text style={styles.ringScore}>{readiness.score || 0}</Text>
                  <Text style={styles.ringLabel}>readiness</Text>
                </>
              )}
            </View>
          </View>
          <View style={styles.readinessMeta}>
            {readinessQuery.isError ? (
              <Text style={styles.inlineError}>
                Could not load readiness. Pull down to retry.
              </Text>
            ) : readinessQuery.isLoading ? (
              <Text style={styles.inlineLoading}>Calculating readiness…</Text>
            ) : (
              <>
                <Text style={[styles.readinessTier, { color: readiness.statusColor || Colors.accent }]}>
                  {tierLabel}
                </Text>
                <Text style={styles.readinessBlurb} numberOfLines={3}>
                  {readiness.status
                    ? `${readiness.status}. Training tuned to today.`
                    : 'Recovery, sleep, and HRV all green. Training intensity unlocked.'}
                </Text>
                {sparkData === null ? (
                  <Text style={styles.inlineLoading}>Trend unavailable</Text>
                ) : (
                  <View style={styles.sparkRow}>
                    <Text style={styles.sparkLabel}>7-day</Text>
                    <Sparkline data={sparkData} />
                    {readinessDelta !== 0 && (
                      <Text
                        style={[
                          styles.sparkDelta,
                          { color: readinessDelta > 0 ? Colors.accent : Colors.muted },
                        ]}
                      >
                        {readinessDelta > 0 ? '+' : ''}
                        {readinessDelta}
                      </Text>
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        </GlassPanel>

        {briefQuery.isError ? (
          <GlassPanel style={styles.briefCard} intensity={24} fill="rgba(14,14,18,0.80)" showTopHighlight={false}>
            <View style={styles.briefHeaderRow}>
              <Text style={styles.briefLabel}>Coach L</Text>
            </View>
            <Text style={styles.briefErrorText}>Coach L is offline right now. Pull down to retry.</Text>
          </GlassPanel>
        ) : briefQuery.isLoading ? (
          <GlassPanel style={styles.briefCard} intensity={24} fill="rgba(14,14,18,0.80)" showTopHighlight={false}>
            <View style={styles.briefHeaderRow}>
              <Text style={styles.briefLabel}>Coach L</Text>
            </View>
            <Text style={styles.inlineLoading}>Preparing your brief…</Text>
          </GlassPanel>
        ) : brief ? (
          <Pressable
            onPress={() => setChatOpen(true)}
            style={({ pressed }) => [styles.briefCard, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
            accessibilityLabel="Open chat with Coach L"
          >
            <GlassPanel style={StyleSheet.absoluteFillObject} intensity={24} fill="rgba(14,14,18,0.80)" showTopHighlight={false} />
            <View style={styles.briefHeaderRow}>
              <Text style={styles.briefLabel}>Coach L</Text>
              <View style={styles.briefAskPill}>
                <Feather name="message-circle" size={12} color={Colors.accent} />
                <Text style={styles.briefAskText}>Ask</Text>
              </View>
            </View>
            <Text style={styles.briefText} numberOfLines={4}>{brief}</Text>
          </Pressable>
        ) : null}

        {/* ── Stats — hairline-divided grid ── */}
        <View style={{ marginBottom: Spacing.xxl }}>
          <StatGrid
            stats={[
              { value: streakError ? '—' : String(streak), label: streakError ? 'Streak unavailable' : 'Day streak' },
              { value: String(weeklyVolume), label: 'This week' },
              { value: String(freezesAvailable), label: 'Rest passes' },
            ]}
          />
        </View>

        {/* ── This Week ── */}
        {weekPlanQuery.isError ? (
          <View style={styles.weekSection}>
            <SectionHeader label="THIS WEEK" />
            <Text style={styles.inlineError}>Could not load this week's plan. Pull down to retry.</Text>
          </View>
        ) : weekPlanQuery.isLoading ? (
          <View style={styles.weekSection}>
            <SectionHeader label="THIS WEEK" />
            <Text style={styles.inlineLoading}>Loading weekly plan…</Text>
          </View>
        ) : weekDays.length === 0 ? (
          <View style={styles.weekSection}>
            <SectionHeader label="THIS WEEK" />
            <Text style={styles.inlineError}>No plan yet — tap Enter the arena to generate one.</Text>
          </View>
        ) : (
          <View style={styles.weekSection}>
            <SectionHeader label="THIS WEEK" />
            <View style={styles.weekRow}>
              {weekDays.map((d, i) => {
                const isToday = d.date === todayIso;
                const completed = !!d.completed;
                const rest = d.isRest;
                return (
                  <View
                    key={d.date}
                    style={[
                      styles.dayPill,
                      isToday && styles.dayPillToday,
                      completed && styles.dayPillDone,
                      rest && styles.dayPillRest,
                    ]}
                  >
                    <Text style={[styles.dayLetter, isToday && styles.dayLetterToday]}>
                      {DAY_LETTERS[i]}
                    </Text>
                    <View style={styles.dayDot}>
                      {completed ? (
                        <Feather name="check" size={10} color={Colors.accent} />
                      ) : rest ? (
                        <View style={styles.dayDotRest} />
                      ) : (
                        <View style={[styles.dayDotPlanned, isToday && styles.dayDotToday]} />
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ── Today's Workout ── */}
        <View style={styles.workoutSection}>
          <SectionHeader label="TODAY'S WORKOUT" />

          <Pressable
            onPress={() => router.navigate('/generate' as never)}
            onPressIn={handleCardPressIn}
            onPressOut={handleCardPressOut}
          >
            <Animated.View style={[styles.workoutCard, { transform: [{ scale: cardScale }] }]}>
              <GlassPanel style={StyleSheet.absoluteFillObject} intensity={28} fill="rgba(19,23,29,0.80)" showTopHighlight />
              <View style={styles.workoutCardHeader}>
                <Text style={styles.workoutTag}>{workout.tag}</Text>
                <Text style={styles.workoutDuration}>{workout.duration}</Text>
              </View>
              <View style={styles.workoutNameRow}>
                <Text style={styles.workoutNameLight} numberOfLines={1} ellipsizeMode="tail">{workout.nameLight} </Text>
                <Text style={styles.workoutNameBold} numberOfLines={1} ellipsizeMode="tail">{workout.nameBold}</Text>
              </View>
              {todayWorkoutQuery.isError ? (
                <Text style={styles.inlineError}>
                  Could not load today's plan. Tap to try generating.
                </Text>
              ) : todayWorkoutQuery.isLoading ? (
                <Text style={styles.inlineLoading}>Loading today's plan…</Text>
              ) : (
                <Text style={styles.workoutBlurb} numberOfLines={2}>
                  Built around your readiness and recent volume.
                </Text>
              )}
            </Animated.View>
          </Pressable>

        </View>

      </ScrollView>

      <PinnedCTA bottomInset={botPad}>
        <GoldButton
          label="Enter the arena"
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
    backgroundColor: Colors.arenaBlack,
  },
  scroll: {
    paddingHorizontal: H_PAD,
  },

  /* Top bar */
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.glass.whiteFill,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMonogram: {
    ...Typography.title,
    color: Colors.white,
  },
  iconBtn: {
    padding: 8,
  },

  /* Greeting */
  greeting: {
    marginBottom: 20,
    gap: 6,
  },
  greetingHello: {
    ...Typography.bodySm,
    color: Colors.muted,
  },
  greetingHeadline: {
    ...Typography.heading,
    color: Colors.white,
  },

  /* Readiness ring card */
  readinessCard: {
    borderRadius: CARD_RADIUS,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    position: 'relative',
  },
  ringCenter: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringScore: {
    ...Typography.heading,
    fontSize: 36,
    lineHeight: 38,
    color: Colors.white,
  },
  ringLabel: {
    ...Typography.label,
    color: Colors.muted,
    marginTop: 2,
  },
  readinessMeta: {
    flex: 1,
    gap: 8,
  },
  readinessTier: {
    ...Typography.label,
    color: Colors.accent,
  },
  readinessBlurb: {
    ...Typography.bodySm,
    color: Colors.ink,
    lineHeight: 18,
  },
  sparkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  sparkLabel: {
    ...Typography.label,
    color: Colors.muted,
  },
  sparkDelta: {
    ...Typography.label,
    color: Colors.accent,
  },

  /* Stats — bare, no cards */
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 36,
    marginTop: 16,
    gap: 24,
  },
  statItem: {
    gap: 4,
  },
  statValue: {
    ...Typography.heading,
    color: Colors.white,
  },
  statLabel: {
    ...Typography.label,
    color: Colors.muted,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.divider,
  },
  freezePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.accentDim,
    backgroundColor: Colors.accentFaint,
  },
  freezePillText: {
    ...Typography.label,
    color: Colors.accent,
    fontSize: 9,
    letterSpacing: 1.2,
  },

  briefCard: {
    borderWidth: 1,
    borderColor: Colors.accentDim,
    borderRadius: CARD_RADIUS,
    padding: 14,
    marginBottom: 4,
    gap: 6,
    overflow: 'hidden',
  },
  briefHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  briefLabel: {
    ...Typography.label,
    color: Colors.accent,
  },
  briefAskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.accentDim,
  },
  briefAskText: {
    ...Typography.label,
    color: Colors.accent,
    fontSize: 10,
  },
  briefText: {
    ...Typography.bodySm,
    color: Colors.glass.whiteStrong,
    lineHeight: 22,
  },

  /* This Week */
  weekSection: { gap: 10, marginBottom: 28 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Radius.md,
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    gap: 8,
  },
  dayPillToday: { borderColor: Colors.accent, backgroundColor: Colors.glass.baseFill },
  dayPillDone: { borderColor: Colors.accent + '60' },
  dayPillRest: { opacity: 0.55 },
  dayLetter: { ...Typography.label, color: Colors.muted },
  dayLetterToday: { color: Colors.accent },
  dayDot: { height: 12, alignItems: 'center', justifyContent: 'center' },
  dayDotPlanned: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.muted },
  dayDotToday: { backgroundColor: Colors.accent },
  dayDotRest: { width: 8, height: 1, backgroundColor: Colors.muted },

  /* Workout section */
  workoutSection: {
    gap: 10,
  },
  sectionLabel: {
    ...Typography.label,
    color: Colors.muted,
    marginBottom: 2,
  },

  /* Workout card — flat surface, no hero photo */
  workoutCard: {
    width: '100%',
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.accentDim,
    padding: 20,
    gap: 8,
  },
  workoutCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutTag: {
    ...Typography.label,
    color: Colors.accent,
  },
  workoutDuration: {
    ...Typography.label,
    color: Colors.muted,
  },
  workoutNameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  workoutNameLight: {
    ...Typography.heading,
    fontSize: 22,
    lineHeight: 26,
    color: Colors.glass.whiteStrong,
  },
  workoutNameBold: {
    ...Typography.heading,
    fontSize: 22,
    lineHeight: 26,
    color: Colors.white,
  },
  workoutBlurb: {
    ...Typography.bodySm,
    color: Colors.muted,
    marginTop: 4,
  },

  savedSetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 8,
  },
  savedSetText: { ...Typography.label, color: Colors.muted, letterSpacing: 1.6, fontSize: 11 },
  ctaOuter: {
    marginTop: 2,
  },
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
  briefErrorText: {
    ...Typography.bodySm,
    color: Colors.muted,
    fontStyle: 'italic',
  },
});
