import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo, useRef } from 'react';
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
import { FontFamily, Typography } from '@/constants/typography';
import BottomNav from '@/components/BottomNav';
import { useUser } from '@/context/UserContext';
import { calculateReadiness } from '@/utils/readiness';

const H_PAD = 22;
const MUTED = 'rgba(255,255,255,0.42)';
const DIVIDER = 'rgba(255,255,255,0.12)';

const WORKOUT_LABELS: Record<string, { nameLight: string; nameBold: string; tag: string; duration: string }> = {
  cardio:   { nameLight: 'Engine /',      nameBold: 'Cardio',    tag: 'CONDITIONING', duration: '39 MIN' },
  strength: { nameLight: 'Power /',       nameBold: 'Strength',  tag: 'STRENGTH',     duration: '39 MIN' },
  hybrid:   { nameLight: 'Foundations /', nameBold: 'All-Round', tag: 'ALL-ROUND',    duration: '42 MIN' },
};

function getTierLabel(score: number, tier?: string): string {
  if (tier) return tier;
  if (score >= 85) return 'CHAMPION';
  if (score >= 70) return 'WARRIOR';
  if (score >= 55) return 'GLADIATOR';
  return 'RECRUIT';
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

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const ctaScale = useRef(new Animated.Value(1)).current;

  const handleCtaPressIn = () => {
    Animated.spring(ctaScale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  };

  const handleCtaPressOut = () => {
    Animated.spring(ctaScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }).start();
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
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 12, paddingBottom: 24 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Top Bar ── */}
        <View style={styles.topBar}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarMonogram}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/progress')}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
          >
            <Text style={styles.iconBtnText}>◎</Text>
          </Pressable>
        </View>

        {/* ── Greeting ── */}
        <View style={styles.greeting}>
          <Text style={styles.greetingName}>{displayName.toUpperCase()}</Text>
          <Text style={styles.greetingBadge}>
            {readiness.score} · {tierLabel}
          </Text>
        </View>

        {/* ── Stats — bare numbers, no cards ── */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{streak}</Text>
            <Text style={styles.statLabel}>DAY STREAK</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{weeklyVolume}</Text>
            <Text style={styles.statLabel}>THIS WEEK</Text>
          </View>
        </View>

        {/* ── Today's Workout ── */}
        <View style={styles.workoutSection}>
          <Text style={styles.sectionLabel}>TODAY'S WORKOUT</Text>

          <Pressable
            onPress={() => router.push('/generate')}
            onPressIn={handleCtaPressIn}
            onPressOut={handleCtaPressOut}
          >
            <Animated.View style={[styles.workoutCard, { transform: [{ scale: ctaScale }] }]}>
              <Image
                source={require('@/assets/images/hero-workout.jpg')}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }}
                contentFit="cover"
                contentPosition="center"
              />
              <LinearGradient
                colors={['transparent', 'rgba(8,5,0,0.55)', 'rgba(8,5,0,0.95)']}
                locations={[0.28, 0.62, 1]}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              />

              <View style={styles.durationChip}>
                <Text style={styles.durationChipText}>{workout.duration}</Text>
              </View>

              <View style={styles.workoutCardFooter}>
                <Text style={styles.workoutTag}>{workout.tag}</Text>
                <View style={styles.workoutNameRow}>
                  <Text style={styles.workoutNameLight}>{workout.nameLight} </Text>
                  <Text style={styles.workoutNameBold}>{workout.nameBold}</Text>
                </View>
              </View>
            </Animated.View>
          </Pressable>

          {/* CTA */}
          <Pressable
            onPress={() => router.push('/generate')}
            onPressIn={handleCtaPressIn}
            onPressOut={handleCtaPressOut}
          >
            <Animated.View style={[styles.ctaOuter, { transform: [{ scale: ctaScale }] }]}>
              <View style={styles.ctaContent}>
                <Text style={styles.ctaText}>ENTER THE ARENA</Text>
              </View>
            </Animated.View>
          </Pressable>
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
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMonogram: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    color: Colors.white,
  },
  iconBtn: {
    padding: 8,
  },
  iconBtnText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 22,
    color: MUTED,
  },

  /* Greeting */
  greeting: {
    marginBottom: 28,
    gap: 6,
  },
  greetingName: {
    ...Typography.heading,
    color: Colors.white,
    lineHeight: 56,
  },
  greetingBadge: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 2,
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
    fontFamily: FontFamily.barlowBold,
    fontSize: 36,
    color: Colors.white,
    lineHeight: 38,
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
    height: 36,
    backgroundColor: DIVIDER,
  },

  /* Workout section */
  workoutSection: {
    gap: 10,
  },
  sectionLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    color: MUTED,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },

  /* Workout card */
  workoutCard: {
    width: '100%',
    height: 230,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#181818',
  },
  durationChip: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 3,
  },
  durationChipText: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    color: Colors.white,
    letterSpacing: 1.2,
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
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  workoutNameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  workoutNameLight: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 28,
    color: 'rgba(255,255,255,0.60)',
    lineHeight: 32,
  },
  workoutNameBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 28,
    color: Colors.white,
    lineHeight: 32,
  },

  /* CTA */
  ctaOuter: {
    borderRadius: 999,
    marginTop: 2,
    overflow: 'hidden',
  },
  ctaContent: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 999,
  },
  ctaText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },
});
