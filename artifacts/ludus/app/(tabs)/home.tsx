import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Dimensions, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import GoldButton from '@/components/GoldButton';
import ReadinessRing from '@/components/ReadinessRing';
import { useUser } from '@/context/UserContext';
import { calculateReadiness } from '@/utils/readiness';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const PROTOCOLS: Record<string, { name: string; duration: string; insight: string }> = {
  cardio: { name: 'ENGINE / CARDIO', duration: '39 MIN', insight: 'Push your aerobic ceiling today.' },
  strength: { name: 'POWER / STRENGTH', duration: '39 MIN', insight: 'Drive every rep with intent.' },
  hybrid: { name: 'FOUNDATIONS / ALL-ROUND', duration: '39 MIN', insight: 'Recovery is your edge today.' },
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, history, streak } = useUser();

  const readiness = useMemo(() => calculateReadiness(history), [history]);
  const protocol = PROTOCOLS[profile?.goal ?? 'hybrid'];

  const now = Date.now();
  const dayMs = 86400000;
  const streakDays = Array.from({ length: 7 }, (_, i) => {
    const dayStart = now - (6 - i) * dayMs;
    const done = history.some(h => h.date >= dayStart && h.date < dayStart + dayMs && h.completed);
    const isToday = i === 6;
    return { done, isToday };
  });

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 8, paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.replace('/')} style={styles.logoBtn}>
            <Image
              source={require('@/assets/images/ludus-logo.png')}
              style={styles.headerLogo}
              contentFit="contain"
            />
          </Pressable>
          <Pressable onPress={() => router.push('/progress')} style={styles.menuBtn}>
            <Feather name="bar-chart-2" size={22} color={Colors.arenaGold} />
          </Pressable>
        </View>

        <View style={styles.ringSection}>
          <ReadinessRing
            score={readiness.score}
            status={readiness.status}
            statusColor={readiness.statusColor}
            delta={readiness.delta}
          />
        </View>

        <LinearGradient
          colors={[Colors.iron, Colors.surface]}
          style={styles.protocolCard}
        >
          <View style={styles.protocolTop}>
            <Text style={styles.protocolLabel}>TODAY'S PROTOCOL</Text>
            <Text style={styles.protocolDuration}>{protocol?.duration}</Text>
          </View>
          <Text style={styles.protocolName}>{protocol?.name}</Text>
          <Text style={styles.protocolInsight}>{protocol?.insight}</Text>
        </LinearGradient>

        <GoldButton
          label="ENTER THE ARENA"
          onPress={() => router.push('/generate')}
          style={styles.cta}
        />

        <View style={styles.streakSection}>
          <Text style={styles.streakLabel}>CONSISTENCY</Text>
          <View style={styles.dots}>
            {streakDays.map((d, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  d.done && styles.dotDone,
                  d.isToday && (d.done ? styles.dotToday : styles.dotTodayEmpty),
                ]}
              />
            ))}
          </View>
          {streak > 0 && (
            <Text style={styles.streakCount}>{streak}-DAY STREAK</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  scroll: {
    paddingHorizontal: 24,
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoBtn: {
    padding: 4,
  },
  headerLogo: {
    width: width * 0.36,
    height: width * 0.36 * 0.72,
  },
  menuBtn: {
    padding: 4,
  },
  ringSection: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  protocolCard: {
    borderRadius: 12,
    padding: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  protocolTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  protocolLabel: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 11,
    letterSpacing: 3,
    color: Colors.arenaGold,
    textTransform: 'uppercase',
  },
  protocolDuration: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 13,
    color: Colors.stoneGrey,
    letterSpacing: 1,
  },
  protocolName: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 20,
    color: Colors.white,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  protocolInsight: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.championGold,
    lineHeight: 18,
  },
  cta: {
    width: '100%',
  },
  streakSection: {
    alignItems: 'center',
    gap: 10,
  },
  streakLabel: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 11,
    letterSpacing: 3,
    color: Colors.stoneGrey,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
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
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
  },
  dotTodayEmpty: {
    borderWidth: 1.5,
    borderColor: Colors.arenaGold,
    backgroundColor: 'transparent',
  },
  streakCount: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 12,
    color: Colors.arenaGold,
    letterSpacing: 2,
  },
});
