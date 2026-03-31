import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import BottomNav from '@/components/BottomNav';
import { useUser } from '@/context/UserContext';
import { calculateReadiness } from '@/utils/readiness';

const { width } = Dimensions.get('window');
const H_PAD = 20;

const WORKOUT_LABELS: Record<string, { name: string; tag: string; duration: string }> = {
  cardio:   { name: 'Engine / Cardio',       tag: 'CONDITIONING',  duration: '39 MIN' },
  strength: { name: 'Power / Strength',       tag: 'STRENGTH',      duration: '39 MIN' },
  hybrid:   { name: 'Foundations / All-Round',tag: 'ALL-ROUND',     duration: '42 MIN' },
};

function getStatusShort(score: number): string {
  if (score >= 85) return 'PEAK';
  if (score >= 70) return 'SHARP';
  if (score >= 55) return 'STEADY';
  return 'MEASURED';
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, history, streak } = useUser();

  const readiness = useMemo(() => calculateReadiness(history), [history]);
  const workout = WORKOUT_LABELS[profile?.goal ?? 'hybrid'];

  const now = Date.now();
  const dayMs = 86400000;

  const weeklyVolume = useMemo(
    () => history.filter(h => h.date > now - 7 * dayMs && h.completed).length,
    [history]
  );

  const streakDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => {
      const dayStart = now - (6 - i) * dayMs;
      const done = history.some(h => h.date >= dayStart && h.date < dayStart + dayMs && h.completed);
      return { done, isToday: i === 6 };
    }),
    [history]
  );

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const deltaSign = readiness.delta > 0 ? '+' : '';

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 8, paddingBottom: 24 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Header ── */}
        <View style={styles.header}>
          <Pressable onPress={() => router.replace('/')} style={{ padding: 4 }}>
            <Image
              source={require('@/assets/images/ludus-logo.png')}
              style={styles.headerLogo}
              contentFit="contain"
            />
          </Pressable>
          <Pressable
            onPress={() => router.push('/progress')}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={styles.iconBtnText}>◎</Text>
          </Pressable>
        </View>

        {/* ── Greeting ── */}
        <View style={styles.greeting}>
          <Text style={styles.greetingSub}>Welcome back</Text>
          <Text style={styles.greetingMain}>Let's Train</Text>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.02)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{readiness.score}</Text>
              {readiness.delta !== 0 && (
                <Text style={[
                  styles.statDelta,
                  { color: readiness.delta > 0 ? Colors.stoneGrey : Colors.forgeRed },
                ]}>
                  {deltaSign}{readiness.delta}
                </Text>
              )}
            </View>
            <Text style={styles.statLabel}>READINESS</Text>
            <Text style={styles.statSub}>{getStatusShort(readiness.score)}</Text>
          </View>

          <View style={styles.statCard}>
            <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.02)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{streak}</Text>
            </View>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statSub}>DAYS</Text>
          </View>

          <View style={styles.statCard}>
            <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.02)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{weeklyVolume}</Text>
            </View>
            <Text style={styles.statLabel}>THIS WEEK</Text>
            <Text style={styles.statSub}>SESSIONS</Text>
          </View>
        </View>

        {/* ── Today's Workout ── */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Today's Workout</Text>

          <Pressable
            onPress={() => router.push('/generate')}
            style={({ pressed }) => [styles.workoutCard, { opacity: pressed ? 0.92 : 1 }]}
          >
            {/* Hero image */}
            <Image
              source={require('@/assets/images/hero-weights.png')}
              style={StyleSheet.absoluteFillObject}
              contentFit="cover"
              contentPosition="center"
            />

            {/* Gradient overlay — bottom up */}
            <LinearGradient
              colors={['transparent', 'rgba(10,6,0,0.55)', 'rgba(10,5,0,0.92)']}
              locations={[0.3, 0.65, 1]}
              style={StyleSheet.absoluteFillObject}
            />

            {/* Top-left ready badge */}
            <View style={styles.workoutBadge}>
              <View style={[styles.readinessDot, {
                backgroundColor: readiness.score >= 70 ? Colors.arenaGold : Colors.stoneGrey,
              }]} />
              <Text style={styles.workoutBadgeText}>{getStatusShort(readiness.score)}</Text>
            </View>

            {/* Duration top-right */}
            <View style={styles.durationTag}>
              <Text style={styles.durationText}>{workout.duration}</Text>
            </View>

            {/* Footer content */}
            <View style={styles.workoutFooter}>
              <Text style={styles.workoutTag}>{workout.tag}</Text>
              <Text style={styles.workoutName}>{workout.name}</Text>
              <View style={styles.workoutCta}>
                <Text style={styles.workoutCtaText}>Tap to generate →</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* ── ENTER THE ARENA CTA ── */}
        <Pressable
          onPress={() => router.push('/generate')}
          style={({ pressed }) => [styles.ctaWrap, { transform: [{ scale: pressed ? 0.974 : 1 }] }]}
        >
          <LinearGradient
            colors={['#ffc003', '#ffc003', '#ffc003']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>ENTER THE ARENA</Text>
          </LinearGradient>
        </Pressable>

        {/* ── 7-Dot Streak Tracker ── */}
        <View style={styles.dotsSection}>
          <View style={styles.dotsHeader}>
            <Text style={styles.dotsLabel}>THIS WEEK</Text>
            {streak > 0 && (
              <Text style={styles.dotsStreak}>{streak} DAY STREAK</Text>
            )}
          </View>
          <View style={styles.dotsRow}>
            {streakDays.map((d, i) => (
              <View key={i} style={styles.dotCol}>
                <View style={[
                  styles.dot,
                  d.done && styles.dotDone,
                  d.isToday && d.done && styles.dotToday,
                  d.isToday && !d.done && styles.dotTodayEmpty,
                ]} />
                <Text style={[styles.dotLabel, d.isToday && styles.dotLabelToday]}>
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                </Text>
              </View>
            ))}
          </View>
        </View>

      </ScrollView>

      {/* ── Bottom Nav ── */}
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.iron,
  },
  scroll: {
    paddingHorizontal: H_PAD,
    gap: 24,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLogo: {
    width: width * 0.30,
    height: width * 0.30 * 0.72,
  },
  iconBtn: {
    padding: 8,
  },
  iconBtnText: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 22,
    color: Colors.stoneGrey,
  },

  /* Greeting */
  greeting: {
    gap: 4,
    marginTop: 4,
  },
  greetingSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: Colors.stoneGrey,
    letterSpacing: 0.2,
  },
  greetingMain: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 52,
    color: Colors.white,
    letterSpacing: 1,
    lineHeight: 54,
    textTransform: 'uppercase',
  },

  /* Stats Row */
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'transparent',
    borderRadius: 16,
    padding: 16,
    gap: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    shadowColor: 'rgba(255,255,255,0.15)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
  },
  statValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 34,
    color: Colors.white,
    lineHeight: 34,
    letterSpacing: 0.5,
  },
  statDelta: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 14,
    paddingBottom: 4,
  },
  statLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  statSub: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 12,
    color: Colors.arenaGold,
    letterSpacing: 1,
  },

  /* Section */
  sectionBlock: {
    gap: 14,
  },
  sectionTitle: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 20,
    color: Colors.white,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },

  /* Workout Card */
  workoutCard: {
    width: '100%',
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1E1E1E',
  },
  workoutBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  readinessDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  workoutBadgeText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 11,
    color: Colors.white,
    letterSpacing: 1,
  },
  durationTag: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  durationText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 11,
    color: Colors.white,
    letterSpacing: 1,
  },
  workoutFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
    gap: 4,
  },
  workoutTag: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 12,
    color: Colors.arenaGold,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  workoutName: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 28,
    color: Colors.white,
    letterSpacing: 0.5,
    lineHeight: 32,
  },
  workoutCta: {
    marginTop: 6,
  },
  workoutCtaText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
  },

  /* CTA */
  ctaWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
  },
  ctaGradient: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 15,
    letterSpacing: 4,
    color: '#0A0A0A',
  },

  /* Dots */
  dotsSection: {
    gap: 12,
    paddingBottom: 4,
  },
  dotsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dotsLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: Colors.stoneGrey,
    letterSpacing: 1.5,
  },
  dotsStreak: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: Colors.arenaGold,
    letterSpacing: 0.5,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    backgroundColor: Colors.border,
  },
  dotDone: {
    backgroundColor: Colors.arenaGold,
  },
  dotToday: {
    backgroundColor: Colors.arenaGold,
    shadowColor: Colors.arenaGold,
    shadowOpacity: 0.7,
    shadowRadius: 4,
    elevation: 3,
  },
  dotTodayEmpty: {
    borderWidth: 1.5,
    borderColor: Colors.arenaGold,
    backgroundColor: 'transparent',
  },
  dotLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 10,
    color: Colors.stoneGrey,
    letterSpacing: 0.3,
  },
  dotLabelToday: {
    color: Colors.arenaGold,
  },
});
