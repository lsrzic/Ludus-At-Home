import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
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

const { width, height: screenHeight } = Dimensions.get('window');
const H_PAD = 20;

const WORKOUT_LABELS: Record<string, { name: string; tag: string; duration: string }> = {
  cardio:   { name: 'Engine / Cardio',        tag: 'CONDITIONING', duration: '39 MIN' },
  strength: { name: 'Power / Strength',        tag: 'STRENGTH',     duration: '39 MIN' },
  hybrid:   { name: 'Foundations / All-Round', tag: 'ALL-ROUND',    duration: '42 MIN' },
};

type ReadinessTier = 'HIGH' | 'MID' | 'LOW';

function getReadinessTier(score: number): ReadinessTier {
  if (score >= 85) return 'HIGH';
  if (score >= 60) return 'MID';
  return 'LOW';
}

function getStatusShort(score: number): string {
  if (score >= 85) return 'PEAK';
  if (score >= 70) return 'SHARP';
  if (score >= 55) return 'STEADY';
  return 'MEASURED';
}

function getTimeGreeting(): { first: string; rest: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 10) {
    return { first: 'Rise,', rest: 'Gladiator' };
  }
  if (hour >= 10 && hour < 14) {
    return { first: 'Back', rest: 'For More' };
  }
  if (hour >= 14 && hour < 18) {
    return { first: 'Forge', rest: 'The Afternoon' };
  }
  if (hour >= 18 && hour < 22) {
    return { first: 'End The', rest: 'Day Strong' };
  }
  return { first: 'Late Night,', rest: 'Iron Will' };
}

function getTierAccentColors(tier: ReadinessTier): readonly [string, string, ...string[]] {
  if (tier === 'HIGH') return ['#FFC003', '#D4AF37'];
  if (tier === 'MID') return ['#D4AF37', '#A08020'];
  return ['#CC7722', '#8B5E3C'];
}

function getTierSubCopy(tier: ReadinessTier): string {
  if (tier === 'HIGH') return 'You\'re primed — push hard today';
  if (tier === 'MID') return 'Steady progress beats perfect plans';
  return 'Recovery is training too';
}

function getWorkoutContextLine(history: { completed: boolean; goal?: string }[], tier: ReadinessTier): string {
  const recent = history.slice(-5);
  const completedRecently = recent.filter(h => h.completed).length;
  if (tier === 'LOW') return 'Based on your recovery';
  if (completedRecently >= 3) return 'Building on last week';
  if (tier === 'HIGH') return 'Matched to your peak readiness';
  return 'Based on your recent performance';
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, history, streak } = useUser();

  const readiness = useMemo(() => calculateReadiness(history), [history]);
  const workout = WORKOUT_LABELS[profile?.goal ?? 'hybrid'];
  const tier = getReadinessTier(readiness.score);
  const greeting = getTimeGreeting();
  const tierAccent = getTierAccentColors(tier);
  const tierSub = getTierSubCopy(tier);
  const workoutContext = getWorkoutContextLine(history, tier);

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

  const [displayScore, setDisplayScore] = useState(0);
  const cardFadeAnim = useRef(new Animated.Value(0)).current;
  const cardSlideAnim = useRef(new Animated.Value(12)).current;
  const streakAnims = useRef(streakDays.map(() => new Animated.Value(0))).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const target = readiness.score;
    const duration = 600;
    const steps = 30;
    const stepInterval = duration / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += 1;
      const progress = current / steps;
      setDisplayScore(Math.round(target * progress));
      if (current >= steps) {
        clearInterval(timer);
        setDisplayScore(target);
      }
    }, stepInterval);

    Animated.parallel([
      Animated.timing(cardFadeAnim, {
        toValue: 1,
        duration: 500,
        delay: 200,
        useNativeDriver: false,
      }),
      Animated.timing(cardSlideAnim, {
        toValue: 0,
        duration: 500,
        delay: 200,
        useNativeDriver: false,
      }),
    ]).start();

    const streakSequence = streakDays.map((_, i) =>
      Animated.timing(streakAnims[i], {
        toValue: 1,
        duration: 200,
        delay: i * 40,
        useNativeDriver: false,
      })
    );
    Animated.sequence(streakSequence).start();

    return () => clearInterval(timer);
  }, []);

  function handleArenaPress() {
    rippleOpacity.setValue(0);
    rippleAnim.setValue(0);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(rippleAnim, {
          toValue: 1,
          duration: 320,
          useNativeDriver: false,
        }),
        Animated.timing(rippleOpacity, {
          toValue: 1,
          duration: 120,
          useNativeDriver: false,
        }),
      ]),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: false,
      }),
    ]).start(() => {
      router.push('/generate');
    });
  }

  const flashOpacity = rippleOpacity;
  const flashScale = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 6],
  });

  const backgroundTint = tier === 'LOW' ? '#1A1208' : Colors.iron;

  return (
    <View style={[styles.root, { backgroundColor: backgroundTint }]}>

      {/* Full-screen gold flash signature moment */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.rippleOverlay,
          {
            opacity: flashOpacity,
            transform: [{ scale: flashScale }],
          },
        ]}
      />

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
          <Text style={styles.greetingSub}>{tierSub}</Text>
          <Text style={styles.greetingMain}>
            <Text style={styles.greetingFirstWord}>{greeting.first} </Text>
            <Text style={styles.greetingMainBold}>{greeting.rest}</Text>
          </Text>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>

          {/* Readiness — dominates at flex:2 */}
          <LinearGradient
            colors={['#1C1C1E', '#1C1C1E', '#221A0C']}
            locations={[0, 0.45, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.statCard, styles.statCardReadiness]}
          >
            <View style={styles.statTop}>
              <Text style={styles.statValue}>
                {displayScore}
              </Text>
              {readiness.delta !== 0 && (
                <Text style={[
                  styles.statDelta,
                  { color: readiness.delta > 0 ? Colors.deltaGreen : Colors.deltaRed },
                ]}>
                  {readiness.delta > 0 ? '▲' : '▼'}{deltaSign}{Math.abs(readiness.delta)}
                </Text>
              )}
            </View>
            <Text style={styles.statLabel}>READINESS</Text>

            {/* Status badge with glow inside readiness card */}
            <View style={styles.statusBadgeWrap}>
              <LinearGradient
                colors={tierAccent}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.statusBadge}
              >
                <Text style={styles.statusBadgeText}>{getStatusShort(readiness.score)}</Text>
              </LinearGradient>
            </View>
          </LinearGradient>

          {/* Streak */}
          <LinearGradient
            colors={['#1C1C1E', '#1C1C1E', '#221A0C']}
            locations={[0, 0.45, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.statCard, styles.statCardSmall]}
          >
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{streak}</Text>
            </View>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statSub}>DAYS</Text>
          </LinearGradient>

          {/* This Week */}
          <LinearGradient
            colors={['#1C1C1E', '#1C1C1E', '#221A0C']}
            locations={[0, 0.45, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.statCard, styles.statCardSmall]}
          >
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{weeklyVolume}</Text>
            </View>
            <Text style={styles.statLabel}>THIS WEEK</Text>
            <Text style={styles.statSub}>SESSIONS</Text>
          </LinearGradient>
        </View>

        {/* ── Today's Workout ── */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Today's Workout</Text>

          <Animated.View style={{
            opacity: cardFadeAnim,
            transform: [{ translateY: cardSlideAnim }],
          }}>
            <Pressable
              onPress={() => router.push('/generate')}
              style={({ pressed }) => [styles.workoutCard, { opacity: pressed ? 0.92 : 1 }]}
            >
              {/* 1px highlight edge at top */}
              <View style={styles.workoutCardTopEdge} />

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
                  backgroundColor: readiness.score >= 70 ? Colors.arenaGold : Colors.warmAmber,
                }]} />
                <Text style={styles.workoutBadgeText}>{getStatusShort(readiness.score)}</Text>
              </View>

              {/* Duration top-right */}
              <View style={styles.durationTag}>
                <Text style={styles.durationText}>{workout.duration}</Text>
              </View>

              {/* Footer content */}
              <View style={styles.workoutFooter}>
                <Text style={styles.workoutContext}>{workoutContext}</Text>
                <Text style={styles.workoutTag}>{workout.tag}</Text>
                <Text style={styles.workoutName}>{workout.name}</Text>
                <View style={styles.workoutCta}>
                  <LinearGradient
                    colors={tierAccent}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.workoutCtaGradient}
                  >
                    <Text style={styles.workoutCtaText}>Generate Today's Session →</Text>
                  </LinearGradient>
                </View>
              </View>
            </Pressable>
          </Animated.View>
        </View>

        {/* ── ENTER THE ARENA CTA ── */}
        <View style={styles.ctaOuter}>
          <Pressable
            onPress={handleArenaPress}
            style={({ pressed }) => [styles.ctaWrap, { transform: [{ scale: pressed ? 0.974 : 1 }] }]}
          >
            <LinearGradient
              colors={tierAccent}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>ENTER THE ARENA</Text>
            </LinearGradient>
          </Pressable>
        </View>

        {/* ── Streak Tracker — flame/shield icons ── */}
        <View style={styles.dotsSection}>
          <View style={styles.dotsHeader}>
            <Text style={styles.dotsLabel}>THIS WEEK</Text>
            {streak > 0 && (
              <Text style={styles.dotsStreak}>{streak} DAY STREAK 🔥</Text>
            )}
          </View>
          <View style={styles.dotsRow}>
            {streakDays.map((d, i) => (
              <Animated.View
                key={i}
                style={[styles.dotCol, { opacity: streakAnims[i] }]}
              >
                <StreakIcon done={d.done} isToday={d.isToday} tier={tier} />
                <Text style={[styles.dotLabel, d.isToday && styles.dotLabelToday]}>
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                </Text>
              </Animated.View>
            ))}
          </View>
        </View>

      </ScrollView>

      {/* ── Bottom Nav ── */}
      <BottomNav />
    </View>
  );
}

function StreakIcon({ done, isToday, tier }: { done: boolean; isToday: boolean; tier: ReadinessTier }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isToday && !done) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 700, useNativeDriver: false }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: false }),
        ])
      ).start();
    }
  }, []);

  if (done) {
    return (
      <View style={streakStyles.shield}>
        <LinearGradient
          colors={['#FFC003', '#D4AF37']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={streakStyles.shieldFill}
        >
          <Text style={streakStyles.shieldIcon}>🛡</Text>
        </LinearGradient>
      </View>
    );
  }

  if (isToday) {
    return (
      <Animated.View style={[streakStyles.shield, streakStyles.shieldToday, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={streakStyles.shieldIconEmpty}>🛡</Text>
      </Animated.View>
    );
  }

  return (
    <View style={[streakStyles.shield, streakStyles.shieldEmpty]}>
      <Text style={streakStyles.shieldIconDark}>🛡</Text>
    </View>
  );
}

const streakStyles = StyleSheet.create({
  shield: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  shieldFill: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldIcon: {
    fontSize: 16,
  },
  shieldToday: {
    borderWidth: 1.5,
    borderColor: Colors.arenaGold,
    backgroundColor: 'transparent',
  },
  shieldIconEmpty: {
    fontSize: 16,
    opacity: 0.9,
  },
  shieldEmpty: {
    backgroundColor: Colors.border,
  },
  shieldIconDark: {
    fontSize: 16,
    opacity: 0.2,
  },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.iron,
  },
  scroll: {
    paddingHorizontal: H_PAD,
    gap: 24,
  },

  rippleOverlay: {
    position: 'absolute',
    zIndex: 999,
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: (width * 1.2) / 2,
    backgroundColor: Colors.arenaGold,
    left: -width * 0.1,
    top: screenHeight * 0.3,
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
    fontSize: 46,
    letterSpacing: -1,
    lineHeight: 48,
    textTransform: 'uppercase',
  },
  greetingFirstWord: {
    fontFamily: 'BarlowCondensed_300Light',
    fontSize: 46,
    color: Colors.white,
    letterSpacing: -1,
  },
  greetingMainBold: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 46,
    color: Colors.white,
    letterSpacing: -1,
  },

  /* Stats Row */
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    borderRadius: 16,
    padding: 16,
    gap: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,192,3,0.18)',
  },
  statCardReadiness: {
    flex: 2,
  },
  statCardSmall: {
    flex: 1.5,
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
    fontSize: 13,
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

  statusBadgeWrap: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    shadowColor: Colors.arenaGold,
    shadowOpacity: 0.45,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  statusBadgeText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 10,
    color: Colors.arenaBlack,
    letterSpacing: 1.5,
  },

  /* Section */
  sectionBlock: {
    gap: 14,
  },
  sectionTitle: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 20,
    color: Colors.white,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  /* Workout Card */
  workoutCard: {
    width: '100%',
    height: 240,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1E1E1E',
  },
  workoutCardTopEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    zIndex: 10,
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
  workoutContext: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 0.3,
    marginBottom: 2,
    fontStyle: 'italic',
  },
  workoutTag: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 12,
    color: Colors.arenaGold,
    letterSpacing: 2.5,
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
    marginTop: 8,
    alignSelf: 'flex-start',
    borderRadius: 8,
    overflow: 'hidden',
  },
  workoutCtaGradient: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  workoutCtaText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: Colors.arenaBlack,
    letterSpacing: 0.3,
  },

  /* CTA */
  ctaOuter: {
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  ctaWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  ctaGradient: {
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 16,
    letterSpacing: 4,
    color: '#0A0A0A',
  },

  /* Streak tracker */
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
