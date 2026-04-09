import { LinearGradient } from 'expo-linear-gradient';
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

const WORKOUT_LABELS: Record<string, { name: string; nameLight: string; nameBold: string; tag: string; duration: string }> = {
  cardio:   { name: 'Engine / Cardio',        nameLight: 'Engine /',    nameBold: 'Cardio',      tag: 'CONDITIONING',  duration: '39 MIN' },
  strength: { name: 'Power / Strength',        nameLight: 'Power /',     nameBold: 'Strength',    tag: 'STRENGTH',      duration: '39 MIN' },
  hybrid:   { name: 'Foundations / All-Round', nameLight: 'Foundations /', nameBold: 'All-Round', tag: 'ALL-ROUND',     duration: '42 MIN' },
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

      {/* Dark gradient overlay — fades from semi-transparent at top to opaque at bottom */}
      <LinearGradient
        colors={[
          'rgba(14,14,14,0.45)',
          'rgba(14,14,14,0.62)',
          'rgba(14,14,14,0.88)',
          'rgba(14,14,14,0.97)',
          'rgba(14,14,14,1.0)',
        ]}
        locations={[0, 0.25, 0.5, 0.72, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 12, paddingBottom: 24 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Top Bar: Avatar + Settings ── */}
        <View style={styles.topBar}>
          {/* Circular avatar placeholder */}
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarMonogram}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>

          {/* Settings / menu icon */}
          <Pressable
            onPress={() => router.push('/progress')}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
          >
            <Text style={styles.iconBtnText}>◎</Text>
          </Pressable>
        </View>

        {/* ── Personalized Greeting ── */}
        <View style={styles.greeting}>
          <Text style={styles.greetingHello}>Hello 👋</Text>
          <Text style={styles.greetingName}>{displayName.toUpperCase()}</Text>

          {/* Stat badge line: readiness score · tier */}
          <View style={styles.badgeRow}>
            <Text style={styles.badgeText}>
              ⚡ {readiness.score} · {tierLabel}
            </Text>
          </View>
        </View>

        {/* ── Your Stats: frosted-glass 2-column cards ── */}
        <View style={styles.sectionHeadRow}>
          <Text style={styles.sectionLabelLight}>Your</Text>
          <Text style={styles.sectionLabelBold}> Stats</Text>
        </View>

        <View style={styles.statsRow}>
          {/* Streak card */}
          <View style={styles.glassCard}>
            <Text style={styles.glassCardValue}>{streak}</Text>
            <Text style={styles.glassCardLabel}>DAY STREAK</Text>
          </View>

          {/* Weekly volume card */}
          <View style={styles.glassCard}>
            <Text style={styles.glassCardValue}>{weeklyVolume}</Text>
            <Text style={styles.glassCardLabel}>THIS WEEK</Text>
          </View>
        </View>

        {/* ── Today's Workout ── */}
        <View style={styles.workoutSection}>
          <View style={styles.workoutHeadRow}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={styles.sectionLabelLight}>Today's</Text>
              <Text style={styles.sectionLabelBold}> Workout</Text>
            </View>
            <Text style={styles.workoutDuration}>{workout.duration}</Text>
          </View>

          {/* Workout name with mixed-weight treatment */}
          <View style={styles.workoutNameRow}>
            <Text style={styles.workoutNameLight}>{workout.nameLight} </Text>
            <Text style={styles.workoutNameBold}>{workout.nameBold}</Text>
          </View>
          <Text style={styles.workoutTag}>{workout.tag}</Text>

          {/* Enter the Arena CTA — matte glass button */}
          <Pressable
            onPress={() => router.push('/generate')}
            onPressIn={handleCtaPressIn}
            onPressOut={handleCtaPressOut}
          >
            <Animated.View style={[styles.ctaOuter, { transform: [{ scale: ctaScale }] }]}>
              <View style={styles.ctaBody}>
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
    gap: 0,
  },

  /* Top bar */
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMonogram: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  iconBtn: {
    padding: 8,
  },
  iconBtnText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 22,
    color: 'rgba(255,255,255,0.65)',
  },

  /* Greeting */
  greeting: {
    marginBottom: 32,
  },
  greetingHello: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 18,
    color: 'rgba(255,255,255,0.80)',
    marginBottom: 2,
  },
  greetingName: {
    ...Typography.heading,
    color: Colors.white,
    lineHeight: 56,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  badgeText: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 12,
    color: Colors.crimson,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },

  /* Section headings — mixed-weight */
  sectionHeadRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  sectionLabelLight: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 18,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  sectionLabelBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
    color: Colors.white,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },

  /* Frosted glass stat cards */
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 32,
  },
  glassCard: {
    flex: 1,
    backgroundColor: 'rgba(26,26,26,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 4,
  },
  glassCardValue: {
    ...Typography.statMedium,
    color: Colors.white,
    fontSize: 34,
  },
  glassCardLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    color: 'rgba(255,255,255,0.50)',
    letterSpacing: 2,
  },

  /* Today's Workout section */
  workoutSection: {
    gap: 10,
  },
  workoutHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  workoutDuration: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 1.5,
  },
  workoutNameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  workoutNameLight: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 32,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 0.5,
    lineHeight: 36,
  },
  workoutNameBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 32,
    color: Colors.white,
    letterSpacing: 0.5,
    lineHeight: 36,
  },
  workoutTag: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    color: 'rgba(255,255,255,0.40)',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    marginBottom: 4,
  },

  /* CTA — matte glass button */
  ctaOuter: {
    borderRadius: 10,
    marginTop: 6,
    overflow: 'hidden',
  },
  ctaBody: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.crimson,
    borderRadius: 10,
  },
  ctaText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.white,
    textTransform: 'uppercase',
  },
});
