import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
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
import { CategoryColor, Colors } from '@/constants/colors';
import { FontFamily, Typography } from '@/constants/typography';
import GoldButton from '@/components/GoldButton';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';
import { generateWorkout } from '@/utils/workoutAlgorithm';

const CATEGORY_ACCENT: Record<string, string> = {
  cardio:   '#888888',
  strength: '#aaaaaa',
  hybrid:   '#FFC003',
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
    if (!profile) return;
    const w = generateWorkout(profile.level, profile.goal, profile.equipment);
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

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      {/* Atmospheric background glow */}
      <View style={styles.atmosphericGlow} pointerEvents="none" />

      <Pressable onPress={() => router.back()} style={[styles.backBtn, { top: topPad + 8 }]}>
        <Feather name="x" size={24} color={Colors.stoneGrey} />
      </Pressable>

      {phase === 'loading' && (
        <View style={styles.loadingContainer}>
          {/* Ember particles */}
          <View style={styles.emberOrigin} pointerEvents="none">
            <Animated.View style={[styles.ember, styles.ember1, { transform: [{ translateX: ember1X }, { translateY: ember1Y }], opacity: ember1O }]} />
            <Animated.View style={[styles.ember, styles.ember2, { transform: [{ translateX: ember2X }, { translateY: ember2Y }], opacity: ember2O }]} />
            <Animated.View style={[styles.ember, styles.ember3, { transform: [{ translateX: ember3X }, { translateY: ember3Y }], opacity: ember3O }]} />
          </View>

          {/* Outer rotating dashed ring */}
          <Animated.View style={[styles.outerRing, { transform: [{ rotate: outerSpin }] }]} />

          {/* Inner spinning gradient ring */}
          <Animated.View style={[styles.spinRingWrap, { transform: [{ rotate: spin }] }]}>
            <View style={styles.spinRing}>
              <LinearGradient
                colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber, 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.spinRingGradient}
              />
            </View>
          </Animated.View>

          {/* Center glow */}
          <View style={styles.ringCenter}>
            <View style={styles.ringCenterGlow} />
          </View>

          <Animated.Text style={[styles.forgingText, { transform: [{ scale: pulseAnim }] }]}>
            FORGING YOUR WORKOUT
          </Animated.Text>
          <Text style={styles.forgingSub}>
            Calibrating for {profile?.level} • {profile?.goal}
          </Text>
        </View>
      )}

      {phase === 'reveal' && workout && (
        <Animated.View style={[styles.reveal, { opacity: revealAnim }]}>
          <ScrollView
            contentContainerStyle={styles.revealScroll}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.workoutName}>{workout.name.toUpperCase()}</Text>
            <Text style={styles.workoutMeta}>
              {workout.rounds.length} Rounds • {Math.floor(workout.workSeconds / 60)} Min Each •{' '}
              {Math.round((workout.rounds.length * (workout.workSeconds + workout.restSeconds)) / 60)} Min Total
            </Text>

            <Text style={styles.sectionHeader}>ROUND 1 PREVIEW</Text>

            <View style={styles.exerciseList}>
              {workout.rounds[0].exercises.map((ex, i) => (
                <View key={ex.id} style={styles.exerciseCard}>
                  {/* Top shimmer */}
                  <View style={styles.exerciseCardShimmer} pointerEvents="none">
                    <LinearGradient
                      colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.0)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                  </View>
                  {/* Category left border accent */}
                  <View style={[styles.exerciseCardAccent, { backgroundColor: CATEGORY_ACCENT[ex.category] ?? Colors.stoneGrey }]} />

                  <Text style={styles.exerciseNum}>{String(i + 1).padStart(2, '0')}</Text>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{ex.name.toUpperCase()}</Text>
                    <Text style={styles.exerciseReps}>
                      {profile?.level === 'beginner'
                        ? ex.reps.beginner
                        : profile?.level === 'advanced'
                        ? ex.reps.advanced
                        : ex.reps.intermediate}
                    </Text>
                  </View>
                  <View style={[styles.categoryTag, { borderColor: (CATEGORY_ACCENT[ex.category] ?? Colors.stoneGrey) + '40' }]}>
                    <Text style={[styles.categoryText, { color: CATEGORY_ACCENT[ex.category] ?? Colors.stoneGrey }]}>
                      {ex.category.toUpperCase()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              {/* 3D gold CTA */}
              <Pressable
                onPress={() => router.push('/workout')}
                style={({ pressed }) => [styles.goBtn, { transform: [{ scale: pressed ? 0.975 : 1 }] }]}
              >
                <View style={styles.goBtnBottomEdge} />
                <LinearGradient
                  colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber, '#9A6300']}
                  locations={[0, 0.35, 0.72, 1]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.goBtnGradient}
                >
                  <View style={styles.goBtnSpecular} pointerEvents="none">
                    <LinearGradient
                      colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.0)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                  </View>
                  <Text style={styles.goBtnText}>BEGIN SESSION</Text>
                </LinearGradient>
              </Pressable>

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
  atmosphericGlow: {
    position: 'absolute',
    top: '25%',
    left: -60,
    right: -60,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(200,134,10,0.055)',
  },
  backBtn: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
    padding: 8,
  },

  /* Loading phase */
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
  ember1: {
    width: 4,
    height: 8,
    backgroundColor: Colors.championGold,
  },
  ember2: {
    width: 3,
    height: 6,
    backgroundColor: Colors.arenaGold,
  },
  ember3: {
    width: 3,
    height: 5,
    backgroundColor: Colors.deepAmber,
  },
  outerRing: {
    position: 'absolute',
    width: RING_SIZE + 60,
    height: RING_SIZE + 60,
    borderRadius: (RING_SIZE + 60) / 2,
    borderWidth: 1,
    borderColor: Colors.deepAmber,
    borderStyle: 'dashed',
    opacity: 0.35,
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
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: 'transparent',
  },
  spinRingGradient: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: RING_SIZE / 2,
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
  ringCenterGlow: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.arenaGold,
    opacity: 0.6,
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
  },
  forgingText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 20,
    color: Colors.arenaGold,
    letterSpacing: 3,
    textAlign: 'center',
    textShadowColor: 'rgba(255,192,3,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  forgingSub: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 13,
    color: Colors.stoneGrey,
    textAlign: 'center',
  },

  /* Reveal phase */
  reveal: {
    flex: 1,
  },
  revealScroll: {
    padding: 24,
    gap: 18,
    paddingTop: 56,
  },
  workoutName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 36,
    color: Colors.white,
    letterSpacing: 2.5,
    textShadowColor: 'rgba(255,192,3,0.15)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  workoutMeta: {
    ...Typography.bodyMedium,
    color: Colors.stoneGrey,
    letterSpacing: 0.5,
  },
  sectionHeader: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 11,
    letterSpacing: 2.5,
    color: Colors.arenaGold,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  exerciseList: {
    gap: 8,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(10,7,2,0.90)',
    borderRadius: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    overflow: 'hidden',
    position: 'relative',
  },
  exerciseCardShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  exerciseCardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
  },
  exerciseNum: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    color: Colors.arenaGold,
    opacity: 0.4,
    width: 32,
  },
  exerciseInfo: {
    flex: 1,
    gap: 3,
  },
  exerciseName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 0.8,
    color: Colors.white,
  },
  exerciseReps: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 13,
    color: Colors.arenaGold,
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  categoryText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },

  /* 3D gold go button */
  goBtn: {
    borderRadius: 5,
    overflow: 'visible',
    position: 'relative',
  },
  goBtnBottomEdge: {
    position: 'absolute',
    bottom: -3,
    left: 2,
    right: 2,
    height: 8,
    borderRadius: 5,
    backgroundColor: Colors.shadowBronze,
    opacity: 0.7,
  },
  goBtnGradient: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    overflow: 'hidden',
  },
  goBtnSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 28,
  },
  goBtnText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },
});
