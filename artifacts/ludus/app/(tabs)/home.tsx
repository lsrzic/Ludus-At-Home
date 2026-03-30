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
import { useUser } from '@/context/UserContext';
import { calculateReadiness } from '@/utils/readiness';

const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const H_PAD = 20;
const CARD_W = (width - H_PAD * 2 - CARD_GAP) / 2;

const PROTOCOLS = [
  {
    id: 'all-round',
    type: 'All-Round',
    tag: 'FULL BODY',
    duration: '42 MIN',
    level: 'ADVANCED',
    ready: true,
    colors: ['#2E1E08', '#1A1006', '#111'] as readonly [string, string, string],
    accent: '#D4A84B',
  },
  {
    id: 'strength',
    type: 'Strength',
    tag: 'UPPER BODY',
    duration: '38 MIN',
    level: 'HARD',
    ready: false,
    colors: ['#0E1624', '#0A0F18', '#111'] as readonly [string, string, string],
    accent: '#4A7FA8',
  },
  {
    id: 'conditioning',
    type: 'Conditioning',
    tag: 'CARDIO',
    duration: '25 MIN',
    level: 'INTENSE',
    ready: false,
    colors: ['#220E0E', '#140808', '#111'] as readonly [string, string, string],
    accent: '#A84A4A',
  },
  {
    id: 'foundations',
    type: 'All-Round',
    tag: 'LEGS + CORE',
    duration: '35 MIN',
    level: 'MODERATE',
    ready: false,
    colors: ['#0E1A0E', '#081008', '#111'] as readonly [string, string, string],
    accent: '#4A8A4A',
  },
];

function getStatusShort(score: number): string {
  if (score >= 85) return 'PEAK';
  if (score >= 70) return 'SHARP';
  if (score >= 55) return 'STEADY';
  return 'MEASURED';
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { history, streak } = useUser();

  const readiness = useMemo(() => calculateReadiness(history), [history]);

  const now = Date.now();
  const dayMs = 86400000;

  const weeklyVolume = useMemo(() => {
    const count = history.filter(h => h.date > now - 7 * dayMs && h.completed).length;
    return count;
  }, [history]);

  const streakDays = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => {
      const dayStart = now - (6 - i) * dayMs;
      const done = history.some(h => h.date >= dayStart && h.date < dayStart + dayMs && h.completed);
      return { done, isToday: i === 6 };
    }),
    [history]
  );

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const deltaSign = readiness.delta >= 0 ? '+' : '';

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 8, paddingBottom: botPad + 32 },
        ]}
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
            <Text style={styles.iconBtnText}>↗</Text>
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
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{readiness.score}</Text>
              {readiness.delta !== 0 && (
                <Text style={[
                  styles.statDelta,
                  { color: readiness.delta > 0 ? '#5AAA7A' : Colors.forgeRed },
                ]}>
                  {deltaSign}{readiness.delta}
                </Text>
              )}
            </View>
            <Text style={styles.statLabel}>READINESS</Text>
            <Text style={styles.statSub}>{getStatusShort(readiness.score)}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{streak}</Text>
            </View>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statSub}>DAYS</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statValue}>{weeklyVolume}</Text>
            </View>
            <Text style={styles.statLabel}>THIS WEEK</Text>
            <Text style={styles.statSub}>SESSIONS</Text>
          </View>
        </View>

        {/* ── Protocols Section ── */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>PROTOCOLS</Text>
            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          <View style={styles.cardsGrid}>
            {PROTOCOLS.map((p) => (
              <Pressable
                key={p.id}
                style={({ pressed }) => [styles.card, { opacity: pressed ? 0.88 : 1 }]}
                onPress={() => router.push('/generate')}
              >
                <LinearGradient
                  colors={p.colors}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />

                {/* Accent bar top */}
                <View style={[styles.cardAccent, { backgroundColor: p.accent }]} />

                {/* READY badge */}
                {p.ready && (
                  <View style={styles.badgeReady}>
                    <Text style={styles.badgeText}>READY</Text>
                  </View>
                )}

                {/* Footer */}
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.75)']}
                  style={styles.cardFooter}
                >
                  <Text style={styles.cardTag}>{p.tag}</Text>
                  <Text style={styles.cardType}>{p.type}</Text>
                  <View style={styles.cardMeta}>
                    <Text style={styles.cardDetail}>{p.duration}</Text>
                    <Text style={styles.cardDot}>·</Text>
                    <Text style={styles.cardDetail}>{p.level}</Text>
                  </View>
                </LinearGradient>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ── CTA ── */}
        <Pressable
          onPress={() => router.push('/generate')}
          style={({ pressed }) => [styles.ctaWrap, { transform: [{ scale: pressed ? 0.974 : 1 }] }]}
        >
          <LinearGradient
            colors={['#C88A28', '#D4A84B', '#C48A25']}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    fontFamily: 'Oswald_400Regular',
    fontSize: 20,
    color: Colors.stoneGrey,
  },

  /* Greeting */
  greeting: {
    gap: 4,
    marginTop: 4,
  },
  greetingSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.stoneGrey,
  },
  greetingMain: {
    fontFamily: 'Inter_700Bold',
    fontSize: 36,
    color: Colors.white,
    letterSpacing: -0.5,
    lineHeight: 40,
  },

  /* Stats Row */
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
  },
  statValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    color: Colors.white,
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  statDelta: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    paddingBottom: 3,
  },
  statLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  statSub: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    color: Colors.arenaGold,
    letterSpacing: 0.5,
  },

  /* Section */
  sectionBlock: {
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.white,
    letterSpacing: 0.3,
  },
  seeAll: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.stoneGrey,
  },

  /* Cards Grid */
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  card: {
    width: CARD_W,
    height: CARD_W,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
  },
  cardAccent: {
    position: 'absolute',
    top: 0,
    left: 20,
    width: 28,
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  badgeReady: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.arenaGold,
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    color: '#0A0A0A',
    letterSpacing: 1.5,
  },
  cardFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 28,
    gap: 2,
  },
  cardTag: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 1.5,
  },
  cardType: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: Colors.white,
    letterSpacing: -0.2,
    lineHeight: 18,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  cardDetail: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
  },
  cardDot: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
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
    fontFamily: 'Oswald_700Bold',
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
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: Colors.stoneGrey,
    letterSpacing: 1.5,
  },
  dotsStreak: {
    fontFamily: 'Inter_600SemiBold',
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
    backgroundColor: Colors.championGold,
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
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    color: Colors.stoneGrey,
    letterSpacing: 0.3,
  },
  dotLabelToday: {
    color: Colors.arenaGold,
  },
});
