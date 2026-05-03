import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { navigateToTabRoot } from '@/lib/navigation';
import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, Radius, getTopPad } from '@/constants/spacing';
import BottomNav from '@/components/BottomNav';
import CoachChatSheet from '@/components/CoachChatSheet';
import FreezeNoteSheet from '@/components/FreezeNoteSheet';
import GoldButton from '@/components/GoldButton';
import { workoutCopy, getTierLabel } from '@/lib/labels';
import { useUser } from '@/context/UserContext';
import {
  useGetWeekPlan,
  useGetReadiness,
  useGetCoachBrief,
  useGetTodayWorkout,
} from '@workspace/api-client-react';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {
    profile,
    history,
    streak,
    freezesAvailable,
    showFirstFreezeNote,
    dismissFirstFreezeNote,
  } = useUser();

  // Server-driven readiness — same coach engine that powers session generation,
  // so what the user sees here matches what their workout is actually tuned to.
  const readinessQuery = useGetReadiness();
  const readiness = readinessQuery.data ?? { score: 0, status: '', statusColor: '', delta: 0 };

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

  const cardScale = useRef(new Animated.Value(1)).current;
  const [chatOpen, setChatOpen] = useState(false);

  const handleCardPressIn = () => {
    Animated.spring(cardScale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  };

  const handleCardPressOut = () => {
    Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }).start();
  };

  const displayName = profile?.name ?? 'Athlete';
  const tierLabel = getTierLabel(readiness.score, profile?.tier);

  return (
    <View style={styles.root}>
      {/* Full-bleed background image */}
      <Image
        source={require('@/assets/images/hero-weights.png')}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        contentPosition="center"
      />

      {/* Blur layer */}
      <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />

      {/* Dark gradient overlay */}
      <LinearGradient
        colors={Colors.gradient.arenaScrim}
        locations={[0, 0.25, 0.5, 0.72, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: 24 }]}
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
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => navigateToTabRoot(navigation, '/progress')}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Open progress"
          >
            <Feather name="bar-chart-2" size={22} color={Colors.muted} />
          </Pressable>
        </View>

        {/* ── Greeting ── */}
        <View style={styles.greeting}>
          <Text
            style={styles.greetingName}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {displayName.toUpperCase()}
          </Text>
          <Text style={styles.greetingBadge} numberOfLines={1}>
            {readiness.score} · {tierLabel}
          </Text>
        </View>

        {brief && (
          <Pressable
            onPress={() => setChatOpen(true)}
            style={({ pressed }) => [styles.briefCard, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
            accessibilityLabel="Open chat with Coach L"
          >
            <View style={styles.briefHeaderRow}>
              <Text style={styles.briefLabel}>COACH L</Text>
              <View style={styles.briefAskPill}>
                <Feather name="message-circle" size={12} color={Colors.gold} />
                <Text style={styles.briefAskText}>ASK</Text>
              </View>
            </View>
            <Text style={styles.briefText} numberOfLines={4}>{brief}</Text>
          </Pressable>
        )}

        {/* ── Stats — bare numbers, no cards ── */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{streak}</Text>
            <Text style={styles.statLabel}>Day streak</Text>
            {freezesAvailable > 0 && (
              <View style={styles.freezePill} accessibilityLabel={`${freezesAvailable} rest-day pass available`}>
                <Feather name="shield" size={10} color={Colors.gold} />
                <Text style={styles.freezePillText}>
                  {freezesAvailable} REST PASS{freezesAvailable === 1 ? '' : 'ES'}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{weeklyVolume}</Text>
            <Text style={styles.statLabel}>This week</Text>
          </View>
        </View>

        {/* ── This Week ── */}
        {weekDays.length > 0 && (
          <View style={styles.weekSection}>
            <Text style={styles.sectionLabel}>THIS WEEK</Text>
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
                        <Feather name="check" size={10} color={Colors.gold} />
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
          <Text style={styles.sectionLabel}>TODAY'S WORKOUT</Text>

          <Pressable
            onPress={() => navigateToTabRoot(navigation, '/generate')}
            onPressIn={handleCardPressIn}
            onPressOut={handleCardPressOut}
          >
            <Animated.View style={[styles.workoutCard, { transform: [{ scale: cardScale }] }]}>
              <Image
                source={require('@/assets/images/hero-workout.jpg')}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }}
                contentFit="cover"
                contentPosition="center"
              />
              <LinearGradient
                colors={Colors.gradient.warmFade}
                locations={[0.28, 0.62, 1]}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              />

              <View style={styles.durationChip}>
                <Text style={styles.durationChipText}>{workout.duration}</Text>
              </View>

              <View style={styles.workoutCardFooter}>
                <Text style={styles.workoutTag}>{workout.tag}</Text>
                <View style={styles.workoutNameRow}>
                  <Text style={styles.workoutNameLight} numberOfLines={1} ellipsizeMode="tail">{workout.nameLight} </Text>
                  <Text style={styles.workoutNameBold} numberOfLines={1} ellipsizeMode="tail">{workout.nameBold}</Text>
                </View>
              </View>
            </Animated.View>
          </Pressable>

          <View style={styles.ctaOuter}>
            <GoldButton
              label="ENTER THE ARENA"
              variant="primary"
              onPress={() => navigateToTabRoot(navigation, '/generate')}
            />
            <Pressable
              onPress={() => router.push('/my-workouts' as never)}
              style={({ pressed }) => [styles.savedSetLink, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel="Pick a saved Set"
            >
              <Feather name="bookmark" size={13} color={Colors.muted} />
              <Text style={styles.savedSetText}>OR PICK A SAVED SET</Text>
            </Pressable>
          </View>
        </View>

      </ScrollView>

      <BottomNav />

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
    ...Typography.monogram,
    color: Colors.white,
  },
  iconBtn: {
    padding: 8,
  },
  iconBtnText: {
    ...Typography.statSection,
    color: Colors.muted,
  },

  /* Greeting */
  greeting: {
    marginBottom: 28,
    gap: 6,
  },
  greetingName: {
    ...Typography.heading,
    color: Colors.white,
  },
  greetingBadge: {
    ...Typography.badge,
    color: Colors.gold,
    textTransform: 'uppercase',
  },

  /* Stats — bare, no cards */
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 36,
    gap: 24,
  },
  statItem: {
    gap: 4,
  },
  statValue: {
    ...Typography.statDisplay,
    color: Colors.white,
  },
  statLabel: {
    ...Typography.labelTracked,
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
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold_border,
    backgroundColor: 'rgba(255,192,3,0.06)',
  },
  freezePillText: {
    ...Typography.label,
    color: Colors.gold,
    fontSize: 9,
    letterSpacing: 1.2,
  },

  briefCard: {
    borderWidth: 1,
    borderColor: Colors.gold_border,
    borderRadius: CARD_RADIUS,
    padding: 14,
    marginBottom: 28,
    gap: 6,
    backgroundColor: Colors.glass.baseFill,
  },
  briefHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  briefLabel: {
    ...Typography.label,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  briefAskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold_border,
  },
  briefAskText: {
    ...Typography.label,
    color: Colors.gold,
    fontSize: 10,
  },
  briefText: {
    ...Typography.bodyDetail,
    color: Colors.glass.whiteSkeleton,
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
  dayPillToday: { borderColor: Colors.gold, backgroundColor: Colors.glass.baseFill },
  dayPillDone: { borderColor: Colors.gold + '60' },
  dayPillRest: { opacity: 0.55 },
  dayLetter: { ...Typography.label, color: Colors.muted, textTransform: 'uppercase' },
  dayLetterToday: { color: Colors.gold },
  dayDot: { height: 12, alignItems: 'center', justifyContent: 'center' },
  dayDotPlanned: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.muted },
  dayDotToday: { backgroundColor: Colors.gold },
  dayDotRest: { width: 8, height: 1, backgroundColor: Colors.muted },

  /* Workout section */
  workoutSection: {
    gap: 10,
  },
  sectionLabel: {
    ...Typography.label,
    color: Colors.muted,
    textTransform: 'uppercase',
    marginBottom: 2,
  },

  /* Workout card */
  workoutCard: {
    width: '100%',
    height: 230,
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  durationChip: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: Colors.glass.overlay,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  durationChipText: {
    ...Typography.chipText,
    color: Colors.white,
  },
  workoutCardFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    gap: 4,
  },
  workoutTag: {
    ...Typography.ctaTextGold,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  workoutNameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  workoutNameLight: {
    ...Typography.cardNameLight,
    color: Colors.glass.whiteSoft,
  },
  workoutNameBold: {
    ...Typography.cardNameBold,
    color: Colors.white,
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
});
