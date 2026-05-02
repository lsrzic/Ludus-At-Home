import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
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
import { H_PAD, CARD_RADIUS, Radius } from '@/constants/spacing';
import GoldButton from '@/components/GoldButton';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';
import { generateWorkout } from '@/utils/workoutAlgorithm';
import type { EquipmentType } from '@/constants/exercises';


const CATEGORY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  strength: { label: 'STRENGTH', color: Colors.gold, bg: Colors.gold_dim2 },
  cardio:   { label: 'CARDIO',   color: Colors.crimson, bg: Colors.crimson_dim },
  hybrid:   { label: 'ALL-ROUND', color: Colors.muted, bg: Colors.glass.whiteFill },
};

export default function GenerateScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const { setWorkout, workout } = useWorkout();
  const [phase, setPhase] = useState<'loading' | 'reveal'>('loading');

  const spinAnim = useRef(new Animated.Value(0)).current;
  const outerSpinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const revealAnim = useRef(new Animated.Value(0)).current;
  const ember1 = useRef(new Animated.Value(0)).current;
  const ember2 = useRef(new Animated.Value(0)).current;
  const ember3 = useRef(new Animated.Value(0)).current;

  const forge = () => {
    const p = profile ?? { level: 'intermediate' as const, goal: 'hybrid' as const, equipment: [] as EquipmentType[] };
    const w = generateWorkout(p.level, p.goal, p.equipment);
    setWorkout(w);
    setTimeout(() => {
      setPhase('reveal');
      Animated.timing(revealAnim, { toValue: 1, duration: 500, useNativeDriver: false }).start();
    }, 2200);
  };

  const runEmber = (anim: Animated.Value, delay: number) => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  };

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 1800, useNativeDriver: false })
    ).start();
    Animated.loop(
      Animated.timing(outerSpinAnim, { toValue: 1, duration: 3600, useNativeDriver: false })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.10, duration: 700, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: false }),
      ])
    ).start();
    runEmber(ember1, 0);
    runEmber(ember2, 600);
    runEmber(ember3, 1200);
    forge();
  }, []);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const outerSpin = outerSpinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });

  const ember1Y = ember1.interpolate({ inputRange: [0, 1], outputRange: [0, -80] });
  const ember1X = ember1.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 14, 4] });
  const ember1O = ember1.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 0.6, 0] });

  const ember2Y = ember2.interpolate({ inputRange: [0, 1], outputRange: [0, -100] });
  const ember2X = ember2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -18, -6] });
  const ember2O = ember2.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 0.5, 0] });

  const ember3Y = ember3.interpolate({ inputRange: [0, 1], outputRange: [0, -60] });
  const ember3X = ember3.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 22, 10] });
  const ember3O = ember3.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.8, 0.4, 0] });

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const repsForLevel = (ex: any) =>
    (profile?.level ?? 'intermediate') === 'beginner'
      ? ex.reps.beginner
      : (profile?.level ?? 'intermediate') === 'advanced'
      ? ex.reps.advanced
      : ex.reps.intermediate;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>

      {/* Atmospheric background — matches home screen */}
      <Image
        source={require('@/assets/images/hero-weights.png')}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        contentPosition="center"
      />
      <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />
      <LinearGradient
        colors={Colors.gradient.arenaScrim}
        locations={[0, 0.25, 0.5, 0.72, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Close button */}
      <Pressable onPress={() => router.back()} style={[styles.backBtn, { top: topPad + 10 }]}>
        <Feather name="x" size={20} color={Colors.muted} />
      </Pressable>

      {/* ── Loading phase ── */}
      {phase === 'loading' && (
        <View style={styles.loadingContainer}>
          <View style={styles.emberOrigin} pointerEvents="none">
            <Animated.View style={[styles.ember, styles.ember1, { transform: [{ translateX: ember1X }, { translateY: ember1Y }], opacity: ember1O }]} />
            <Animated.View style={[styles.ember, styles.ember2, { transform: [{ translateX: ember2X }, { translateY: ember2Y }], opacity: ember2O }]} />
            <Animated.View style={[styles.ember, styles.ember3, { transform: [{ translateX: ember3X }, { translateY: ember3Y }], opacity: ember3O }]} />
          </View>

          <Animated.View style={[styles.outerRing, { transform: [{ rotate: outerSpin }] }]} />

          <Animated.View style={[styles.spinRingWrap, { transform: [{ rotate: spin }] }]}>
            <View style={styles.spinRing} />
          </Animated.View>

          <View style={styles.ringCenter}>
            <View style={styles.ringCenterDot} />
          </View>

          <Animated.Text style={[styles.forgingText, { transform: [{ scale: pulseAnim }] }]}>
            FORGING YOUR WORKOUT
          </Animated.Text>
          <Text style={styles.forgingSub}>
            Calibrating for {profile?.level ?? 'intermediate'} · {profile?.goal ?? 'hybrid'}
          </Text>
        </View>
      )}

      {/* ── Reveal phase ── */}
      {phase === 'reveal' && workout && (
        <Animated.View style={[styles.reveal, { opacity: revealAnim }]}>
          <ScrollView
            contentContainerStyle={[styles.revealScroll, { paddingBottom: botPad + 24 }]}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerEyebrow}>TODAY'S SESSION</Text>
              <Text style={styles.workoutName}>{workout.name.toUpperCase()}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaItem}>{workout.rounds.length} ROUNDS</Text>
                <View style={styles.metaDot} />
                <Text style={styles.metaItem}>{Math.floor(workout.workSeconds / 60)} MIN WORK</Text>
                <View style={styles.metaDot} />
                <Text style={styles.metaItem}>
                  {Math.round((workout.rounds.length * (workout.workSeconds + workout.restSeconds)) / 60)} MIN TOTAL
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Section label */}
            <Text style={styles.sectionLabel}>ROUND 1 — EXERCISE PREVIEW</Text>

            {/* Exercise list */}
            <View style={styles.exerciseList}>
              {workout.rounds[0].exercises.map((ex: any, i: number) => {
                const cat = CATEGORY_CONFIG[ex.category] ?? CATEGORY_CONFIG.hybrid;
                return (
                  <View key={ex.id} style={styles.exerciseCard}>
                    {/* Glass background */}
                    <BlurView intensity={12} tint="dark" style={StyleSheet.absoluteFillObject} />
                    <View style={styles.cardGlassFill} />

                    {/* Category left strip */}
                    <View style={[styles.cardStrip, { backgroundColor: cat.color }]} />
                    {/* Thumbnail */}
                    <View style={styles.thumbWrap}>
                      <Image
                        source={{ uri: ex.imageUrl }}
                        style={styles.thumb}
                        contentFit="cover"
                        contentPosition="center"
                      />
                      {/* Subtle dark scrim so text doesn't bleed */}
                      <View style={styles.thumbScrim} />
                    </View>

                    {/* Name + reps */}
                    <View style={styles.exerciseInfo}>
                      <Text style={styles.exerciseName} numberOfLines={1} ellipsizeMode="tail">
                        {ex.name}
                      </Text>
                      <Text style={styles.exerciseMetaText} numberOfLines={1}>
                        {repsForLevel(ex)}
                      </Text>
                    </View>

                    {/* Category badge */}
                    <View style={[styles.categoryBadge, { backgroundColor: cat.bg, borderColor: cat.color + '50' }]}>
                      <Text style={[styles.categoryBadgeText, { color: cat.color }]} numberOfLines={1}>
                        {cat.label}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <GoldButton
                label="BEGIN SESSION"
                variant="primary"
                onPress={() => router.push('/workout')}
              />
              <GoldButton
                label="SHUFFLE"
                variant="ghost"
                onPress={() => {
                  setPhase('loading');
                  revealAnim.setValue(0);
                  forge();
                }}
              />
            </View>
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
}

const RING_SIZE = 100;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  backBtn: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
    padding: 8,
  },

  /* Loading */
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  emberOrigin: {
    position: 'absolute',
    top: '42%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ember: {
    position: 'absolute',
    borderRadius: 2,
  },
  ember1: { width: 4, height: 8, backgroundColor: Colors.crimson },
  ember2: { width: 3, height: 6, backgroundColor: Colors.crimson },
  ember3: { width: 3, height: 5, backgroundColor: Colors.ember },
  outerRing: {
    position: 'absolute',
    width: RING_SIZE + 60,
    height: RING_SIZE + 60,
    borderRadius: (RING_SIZE + 60) / 2,
    borderWidth: 1,
    borderColor: Colors.gold_border2,
    borderStyle: 'dashed',
    opacity: 1,
  },
  spinRingWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinRing: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 4,
    borderColor: Colors.gold,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  ringCenter: {
    position: 'absolute',
    width: RING_SIZE - 16,
    height: RING_SIZE - 16,
    borderRadius: (RING_SIZE - 16) / 2,
    backgroundColor: Colors.arenaBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenterDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.gold,
  },
  forgingText: {
    ...Typography.heroTitle,
    color: Colors.gold,
    textAlign: 'center',
  },
  forgingSub: {
    ...Typography.bodySmall,
    color: Colors.muted,
    textAlign: 'center',
  },

  /* Reveal */
  reveal: { flex: 1 },
  revealScroll: {
    paddingHorizontal: H_PAD,
    paddingTop: 56,
    gap: 0,
  },

  /* Header */
  header: {
    gap: 8,
    marginBottom: 24,
  },
  headerEyebrow: {
    ...Typography.label,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  workoutName: {
    ...Typography.heroTitle,
    color: Colors.white,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  metaItem: {
    ...Typography.label,
    color: Colors.muted,
    textTransform: 'uppercase',
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 999,
    backgroundColor: Colors.glass.whiteMid,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.glass.whiteFill,
    marginBottom: 20,
  },

  sectionLabel: {
    ...Typography.label,
    color: Colors.muted,
    textTransform: 'uppercase',
    marginBottom: 14,
  },

  /* Exercise cards */
  exerciseList: {
    gap: 8,
    marginBottom: 28,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.glass.baseFill,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    overflow: 'hidden',
    gap: 12,
    paddingRight: 14,
  },
  cardGlassFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.baseFill,
  },
  cardStrip: {
    width: 3,
    alignSelf: 'stretch',
    opacity: 0.75,
  },
  thumbWrap: {
    width: 88,
    height: 88,
    flexShrink: 0,
    position: 'relative',
  },
  thumb: {
    width: 88,
    height: 88,
  },
  thumbScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.overlayLight,
  },
  exerciseInfo: {
    flex: 1,
    gap: 4,
    paddingVertical: 14,
  },
  exerciseName: {
    ...Typography.sectionTitle,
    color: Colors.white,
    lineHeight: 20,
  },
  exerciseMetaText: {
    ...Typography.bodySmall,
    color: Colors.muted,
  },

  /* Category badge — pill */
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignSelf: 'center',
  },
  categoryBadgeText: {
    ...Typography.label,
    textTransform: 'uppercase',
  },

  /* Actions */
  actions: {
    gap: 10,
  },
});
