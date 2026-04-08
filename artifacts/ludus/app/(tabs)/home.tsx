import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo, useRef } from 'react';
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
import { FontFamily, Typography } from '@/constants/typography';
import BottomNav from '@/components/BottomNav';
import { useUser } from '@/context/UserContext';
import { calculateReadiness } from '@/utils/readiness';

const { width } = Dimensions.get('window');
const H_PAD = 22;

const WORKOUT_LABELS: Record<string, { name: string; tag: string; duration: string }> = {
  cardio:   { name: 'Engine / Cardio',        tag: 'CONDITIONING',  duration: '39 MIN' },
  strength: { name: 'Power / Strength',        tag: 'STRENGTH',      duration: '39 MIN' },
  hybrid:   { name: 'Foundations / All-Round', tag: 'ALL-ROUND',     duration: '42 MIN' },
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

  const ctaScale = useRef(new Animated.Value(1)).current;
  const ctaShadow = useRef(new Animated.Value(1)).current;
  const ctaElevation = useRef(new Animated.Value(12)).current;
  const ctaTranslateY = useRef(new Animated.Value(0)).current;

  const handleCtaPressIn = () => {
    Animated.parallel([
      Animated.spring(ctaScale, { toValue: 0.97, useNativeDriver: false, speed: 40, bounciness: 0 }),
      Animated.timing(ctaShadow, { toValue: 0, useNativeDriver: false, duration: 100 }),
      Animated.timing(ctaElevation, { toValue: 2, useNativeDriver: false, duration: 100 }),
      Animated.timing(ctaTranslateY, { toValue: 2, useNativeDriver: false, duration: 100 }),
    ]).start();
  };

  const handleCtaPressOut = () => {
    Animated.parallel([
      Animated.spring(ctaScale, { toValue: 1, useNativeDriver: false, speed: 30, bounciness: 4 }),
      Animated.timing(ctaShadow, { toValue: 1, useNativeDriver: false, duration: 180 }),
      Animated.timing(ctaElevation, { toValue: 12, useNativeDriver: false, duration: 180 }),
      Animated.timing(ctaTranslateY, { toValue: 0, useNativeDriver: false, duration: 180 }),
    ]).start();
  };

  const shadowOpacity = ctaShadow.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.55],
  });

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
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
          >
            <Text style={styles.iconBtnText}>◎</Text>
          </Pressable>
        </View>

        {/* ── Greeting ── */}
        <View style={styles.greeting}>
          <Text style={styles.greetingSub}>Welcome back</Text>
          <Text style={styles.greetingMain}>Let's Train</Text>
        </View>

        {/* ── Readiness Hero + Secondary Stats ── */}
        <View style={styles.statsBlock}>
          {/* Ambient radial glow behind the stats block */}
          <View style={styles.statsAmbientGlow} pointerEvents="none" />

          {/* Primary: Readiness — glass card */}
          <View style={styles.primaryStat}>
            {/* Glass base */}
            <LinearGradient
              colors={['rgba(30,26,10,0.82)', 'rgba(14,12,4,0.94)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            {/* Top-edge specular shimmer */}
            <LinearGradient
              colors={['rgba(255,192,3,0.22)', 'rgba(255,255,255,0.07)', 'transparent']}
              locations={[0, 0.3, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.glassShimmerTop}
              pointerEvents="none"
            />
            {/* Inner frosted glow */}
            <LinearGradient
              colors={['rgba(255,192,3,0.06)', 'transparent']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFillObject}
              pointerEvents="none"
            />
            {/* Gold left accent — gradient */}
            <LinearGradient
              colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.primaryStatAccent}
            />

            <View style={styles.primaryStatInner}>
              <View style={styles.primaryStatLeft}>
                <Text style={styles.primaryStatValue}>{readiness.score}</Text>
                {readiness.delta !== 0 && (
                  <Text style={[
                    styles.primaryStatDelta,
                    { color: readiness.delta > 0 ? Colors.championGold : Colors.stoneGrey },
                  ]}>
                    {deltaSign}{readiness.delta}
                  </Text>
                )}
              </View>
              <View style={styles.primaryStatRight}>
                <Text style={styles.primaryStatLabel}>READINESS</Text>
                <Text style={styles.primaryStatStatus}>{getStatusShort(readiness.score)}</Text>
              </View>
            </View>
          </View>

          {/* Secondary stats — individual glass cards */}
          <View style={styles.secondaryRow}>
            {/* Streak card */}
            <View style={[styles.secondaryStat, styles.glassCard]}>
              <View style={styles.glassCardShimmer} pointerEvents="none">
                <LinearGradient
                  colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
              <Text style={styles.secondaryValue}>{streak}</Text>
              <Text style={styles.secondaryLabel}>DAY STREAK</Text>
            </View>
            {/* Week card */}
            <View style={[styles.secondaryStat, styles.glassCard]}>
              <View style={styles.glassCardShimmer} pointerEvents="none">
                <LinearGradient
                  colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
              <Text style={styles.secondaryValue}>{weeklyVolume}</Text>
              <Text style={styles.secondaryLabel}>THIS WEEK</Text>
            </View>
          </View>
        </View>

        {/* ── Today's Workout ── */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeadRow}>
            <Text style={styles.sectionTitle}>Today's Workout</Text>
            <Text style={styles.sectionMeta}>{workout.duration}</Text>
          </View>

          <Pressable
            onPress={() => router.push('/generate')}
            style={({ pressed }) => [styles.workoutCard, { opacity: pressed ? 0.94 : 1 }]}
          >
            <Image
              source={require('@/assets/images/hero-weights.png')}
              style={StyleSheet.absoluteFillObject}
              contentFit="cover"
              contentPosition="center"
            />
            {/* Deeper cinematic gradient overlay — Task #21's 4-stop richer version */}
            <LinearGradient
              colors={['transparent', 'rgba(5,3,0,0.5)', 'rgba(5,3,0,0.72)', 'rgba(3,2,0,0.97)']}
              locations={[0.15, 0.5, 0.72, 1]}
              style={StyleSheet.absoluteFillObject}
            />

            {/* Status chip — glassy capsule */}
            <View style={styles.statusChip}>
              <LinearGradient
                colors={['rgba(255,255,255,0.14)', 'rgba(0,0,0,0.45)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={[styles.statusDot, {
                backgroundColor: readiness.score >= 70 ? Colors.arenaGold : Colors.stoneGrey,
              }]} />
              <Text style={styles.statusChipText}>{getStatusShort(readiness.score)}</Text>
            </View>

            <View style={styles.workoutFooter}>
              <Text style={styles.workoutTag}>{workout.tag}</Text>
              <Text style={styles.workoutName}>{workout.name}</Text>
              <Text style={styles.workoutCta}>Tap to generate →</Text>
            </View>
          </Pressable>
        </View>

        {/* ── Enter the Arena CTA — 3D liquid gold button (Task #21 animation + Task #22 colors) ── */}
        <Pressable
          onPress={() => router.push('/generate')}
          onPressIn={handleCtaPressIn}
          onPressOut={handleCtaPressOut}
        >
          <Animated.View style={[
            styles.ctaOuter,
            {
              shadowOpacity,
              elevation: ctaElevation,
              transform: [{ scale: ctaScale }, { translateY: ctaTranslateY }],
            },
          ]}>
            {/* Bottom dark shadow edge */}
            <View style={styles.ctaBottomEdge} />
            {/* Body gradient: bright gold → deep amber using Task #22 color constants */}
            <LinearGradient
              colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber, '#9A6300']}
              locations={[0, 0.35, 0.72, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.ctaBody}
            >
              {/* Top-edge specular highlight stripe */}
              <LinearGradient
                colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.0)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.ctaSpecular}
                pointerEvents="none"
              />
              {/* Inner depth layer — subtle dark at bottom */}
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.18)']}
                start={{ x: 0, y: 0.4 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFillObject}
                pointerEvents="none"
              />
              <Text style={styles.ctaText}>ENTER THE ARENA</Text>
            </LinearGradient>
          </Animated.View>
        </Pressable>

        {/* ── 7-Day Week View ── */}
        <View style={styles.weekSection}>
          <View style={styles.weekHeader}>
            <Text style={styles.weekLabel}>THIS WEEK</Text>
            {streak > 0 && (
              <Text style={styles.weekStreak}>{streak} DAY STREAK</Text>
            )}
          </View>
          <View style={styles.weekRow}>
            {streakDays.map((d, i) => (
              <View key={i} style={styles.dayCol}>
                {/* Glassy diamond tick */}
                <View style={[
                  styles.dayDiamond,
                  d.done && styles.dayDiamondDone,
                  d.isToday && !d.done && styles.dayDiamondToday,
                ]}>
                  {d.done && (
                    <LinearGradient
                      colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                  )}
                </View>
                <Text style={[styles.dayLabel, d.isToday && styles.dayLabelToday]}>
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                </Text>
              </View>
            ))}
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
    backgroundColor: Colors.iron,
  },
  scroll: {
    paddingHorizontal: H_PAD,
    gap: 0,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerLogo: {
    width: width * 0.28,
    height: width * 0.28 * 0.72,
  },
  iconBtn: {
    padding: 8,
  },
  iconBtnText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 22,
    color: Colors.stoneGrey,
  },

  greeting: {
    marginBottom: 20,
  },
  greetingSub: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 13,
    color: Colors.stoneGrey,
    letterSpacing: 0.1,
    marginBottom: 2,
  },
  greetingMain: {
    ...Typography.heading,
    color: Colors.white,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(255,192,3,0.18)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },

  /* Stats block */
  statsBlock: {
    gap: 6,
    marginBottom: 22,
  },

  statsAmbientGlow: {
    position: 'absolute',
    left: '50%',
    top: '30%',
    width: width * 1.2,
    height: width * 0.8,
    marginLeft: -(width * 0.6),
    borderRadius: width * 0.6,
    backgroundColor: 'rgba(255,192,3,0.038)',
  },

  /* Primary stat — glass */
  primaryStat: {
    borderWidth: 1,
    borderColor: Colors.glass.borderGlow,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: 6,
    backgroundColor: 'rgba(12,8,2,0.92)',
  },
  glassShimmerTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 36,
  },
  primaryStatAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
  },
  primaryStatInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  primaryStatLeft: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  primaryStatValue: {
    ...Typography.heroNumber,
    color: Colors.white,
  },
  primaryStatDelta: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 16,
    paddingBottom: 8,
  },
  primaryStatRight: {
    alignItems: 'flex-end',
    paddingBottom: 6,
    gap: 3,
  },
  primaryStatLabel: {
    ...Typography.label,
    color: Colors.stoneGrey,
    letterSpacing: 2,
  },
  primaryStatStatus: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    color: Colors.championGold,
    letterSpacing: 2,
    textShadowColor: 'rgba(255,192,3,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },

  /* Secondary stats row — individual glass cards */
  secondaryRow: {
    flexDirection: 'row',
    gap: 6,
  },
  secondaryStat: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 3,
  },
  glassCard: {
    backgroundColor: 'rgba(10,7,2,0.90)',
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: 6,
    overflow: 'hidden',
  },
  glassCardShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  secondaryValue: {
    ...Typography.statMedium,
    color: Colors.white,
  },
  secondaryLabel: {
    ...Typography.labelSmall,
    color: Colors.stoneGrey,
  },

  /* Section */
  sectionBlock: {
    gap: 12,
    marginBottom: 18,
  },
  sectionHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  sectionTitle: {
    ...Typography.sectionTitle,
    color: Colors.white,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  sectionMeta: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 12,
    color: Colors.stoneGrey,
    letterSpacing: 1.5,
  },

  /* Workout Card */
  workoutCard: {
    width: '100%',
    height: 210,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statusChip: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 1,
  },
  statusChipText: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    color: Colors.white,
    letterSpacing: 1.2,
  },
  workoutFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
    gap: 3,
  },
  workoutTag: {
    ...Typography.tag,
    color: Colors.arenaGold,
    textTransform: 'uppercase',
  },
  workoutName: {
    ...Typography.cardTitle,
    color: Colors.white,
  },
  workoutCta: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    color: 'rgba(255,255,255,0.40)',
    marginTop: 4,
  },

  /* CTA — 3D liquid gold button (Task #21 animation logic + Task #22 colors) */
  ctaOuter: {
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 22,
    shadowColor: Colors.shadowBronze,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 12,
  },
  ctaBottomEdge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    zIndex: 2,
  },
  ctaBody: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 6,
  },
  ctaSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 28,
    zIndex: 1,
  },
  ctaText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.arenaBlack,
    zIndex: 2,
    textShadowColor: 'rgba(255,255,255,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    textTransform: 'uppercase',
  },

  /* Week view */
  weekSection: {
    gap: 12,
    paddingBottom: 8,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    color: Colors.stoneGrey,
    letterSpacing: 2,
  },
  weekStreak: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    color: Colors.arenaGold,
    letterSpacing: 0.5,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },
  /* Glassy diamond shape */
  dayDiamond: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: Colors.border,
    transform: [{ rotate: '45deg' }],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  dayDiamondDone: {
    borderColor: 'rgba(255,192,3,0.5)',
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 3,
  },
  dayDiamondToday: {
    borderWidth: 1.5,
    borderColor: Colors.arenaGold,
    backgroundColor: 'transparent',
  },
  dayLabel: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 0.5,
  },
  dayLabelToday: {
    color: Colors.arenaGold,
  },
});
