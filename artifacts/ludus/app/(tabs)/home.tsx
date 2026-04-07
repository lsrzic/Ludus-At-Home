import { LinearGradient } from 'expo-linear-gradient';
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
          {/* Primary: Readiness — wide and dominant */}
          <View style={styles.primaryStat}>
            <View style={styles.primaryStatInner}>
              <View style={styles.primaryStatLeft}>
                <Text style={styles.primaryStatValue}>{readiness.score}</Text>
                {readiness.delta !== 0 && (
                  <Text style={[
                    styles.primaryStatDelta,
                    { color: readiness.delta > 0 ? Colors.arenaGold : Colors.stoneGrey },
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
            {/* Gold accent bar — left edge */}
            <View style={styles.primaryStatAccent} />
          </View>

          {/* Secondary stats — compact row */}
          <View style={styles.secondaryRow}>
            <View style={styles.secondaryStat}>
              <Text style={styles.secondaryValue}>{streak}</Text>
              <Text style={styles.secondaryLabel}>DAY STREAK</Text>
            </View>
            <View style={styles.secondaryDivider} />
            <View style={styles.secondaryStat}>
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
            <LinearGradient
              colors={['transparent', 'rgba(8,5,0,0.6)', 'rgba(8,5,0,0.94)']}
              locations={[0.25, 0.6, 1]}
              style={StyleSheet.absoluteFillObject}
            />

            {/* Status chip — top left, no rounded pill shape */}
            <View style={styles.statusChip}>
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

        {/* ── Enter the Arena CTA ── */}
        <Pressable
          onPress={() => router.push('/generate')}
          style={({ pressed }) => [styles.ctaWrap, { opacity: pressed ? 0.88 : 1 }]}
        >
          <View style={styles.ctaInner}>
            <Text style={styles.ctaText}>ENTER THE ARENA</Text>
          </View>
          {/* Left structural accent */}
          <View style={styles.ctaAccent} />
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
                <View style={[
                  styles.dayTick,
                  d.done && styles.dayTickDone,
                  d.isToday && !d.done && styles.dayTickToday,
                ]} />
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
    marginBottom: 20,
  },
  headerLogo: {
    width: width * 0.28,
    height: width * 0.28 * 0.72,
  },
  iconBtn: {
    padding: 8,
  },
  iconBtnText: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 22,
    color: Colors.stoneGrey,
  },

  greeting: {
    marginBottom: 24,
  },
  greetingSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    letterSpacing: 0.1,
    marginBottom: 2,
  },
  greetingMain: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 58,
    color: Colors.white,
    letterSpacing: 0.5,
    lineHeight: 58,
    textTransform: 'uppercase',
  },

  /* Stats block */
  statsBlock: {
    gap: 2,
    marginBottom: 28,
  },

  /* Primary stat */
  primaryStat: {
    backgroundColor: Colors.arenaBlack,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomWidth: 0,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  primaryStatAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: Colors.arenaGold,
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
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 64,
    color: Colors.white,
    lineHeight: 64,
    letterSpacing: -1,
  },
  primaryStatDelta: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 16,
    paddingBottom: 8,
  },
  primaryStatRight: {
    alignItems: 'flex-end',
    paddingBottom: 6,
    gap: 2,
  },
  primaryStatLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 2,
  },
  primaryStatStatus: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 13,
    color: Colors.arenaGold,
    letterSpacing: 2,
  },

  /* Secondary stats row */
  secondaryRow: {
    flexDirection: 'row',
    backgroundColor: Colors.arenaBlack,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryStat: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 3,
  },
  secondaryDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  secondaryValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 28,
    color: Colors.white,
    lineHeight: 28,
  },
  secondaryLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 1.8,
  },

  /* Section */
  sectionBlock: {
    gap: 12,
    marginBottom: 20,
  },
  sectionHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  sectionTitle: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 18,
    color: Colors.white,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  sectionMeta: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 12,
    color: Colors.stoneGrey,
    letterSpacing: 1.5,
  },

  /* Workout Card */
  workoutCard: {
    width: '100%',
    height: 210,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
  },
  statusChip: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 2,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 1,
  },
  statusChipText: {
    fontFamily: 'DMSans_600SemiBold',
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
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 11,
    color: Colors.arenaGold,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  workoutName: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 26,
    color: Colors.white,
    letterSpacing: 0.3,
    lineHeight: 30,
  },
  workoutCta: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 4,
  },

  /* CTA */
  ctaWrap: {
    overflow: 'hidden',
    backgroundColor: Colors.arenaGold,
    borderRadius: 4,
    marginBottom: 28,
  },
  ctaAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  ctaInner: {
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 14,
    letterSpacing: 5,
    color: Colors.arenaBlack,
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
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 10,
    color: Colors.stoneGrey,
    letterSpacing: 2,
  },
  weekStreak: {
    fontFamily: 'DMSans_600SemiBold',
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
  dayTick: {
    width: 8,
    height: 8,
    borderRadius: 1,
    backgroundColor: Colors.border,
  },
  dayTickDone: {
    backgroundColor: Colors.arenaGold,
  },
  dayTickToday: {
    borderWidth: 1.5,
    borderColor: Colors.arenaGold,
    backgroundColor: 'transparent',
  },
  dayLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 0.5,
  },
  dayLabelToday: {
    color: Colors.arenaGold,
  },
});
