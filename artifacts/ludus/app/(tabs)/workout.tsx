import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontFamily, Typography } from '@/constants/typography';
import RoundProgressBar from '@/components/RoundProgressBar';
import GoldButton from '@/components/GoldButton';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';

type Phase = 'ready' | 'work' | 'rest' | 'done';

export default function WorkoutScreen() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { workout } = useWorkout();
  const { addWorkoutHistory, profile } = useUser();

  const [phase, setPhase] = useState<Phase>('ready');
  const [currentRound, setCurrentRound] = useState(1);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(workout?.workSeconds ?? 240);
  const [paused, setPaused] = useState(false);
  const [totalReps, setTotalReps] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  const totalRounds = workout?.rounds.length ?? 8;
  const currentExercises = workout?.rounds[currentRound - 1]?.exercises ?? [];
  const workSecs = workout?.workSeconds ?? 240;
  const restSecs = workout?.restSeconds ?? 60;

  const activeExercise = currentExercises[currentExerciseIndex] ?? currentExercises[0];
  const nextRoundFirstExercise = workout?.rounds[currentRound]?.exercises?.[0];

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const haptic = useCallback((style: 'light' | 'medium' | 'heavy') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(
        style === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy :
        style === 'medium' ? Haptics.ImpactFeedbackStyle.Medium :
        Haptics.ImpactFeedbackStyle.Light
      );
    }
  }, []);

  const finishWorkout = useCallback(async () => {
    stopTimer();
    setPhase('done');
    haptic('heavy');
    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    await addWorkoutHistory({
      date: Date.now(),
      goal: profile?.goal ?? 'hybrid',
      level: profile?.level ?? 'intermediate',
      totalRounds: currentRound,
      totalReps,
      durationSeconds: elapsed,
      completed: currentRound >= totalRounds,
    });
    router.replace('/victory');
  }, [currentRound, totalRounds, totalReps, profile]);

  const advanceRound = useCallback(() => {
    haptic('heavy');
    if (currentRound >= totalRounds) {
      finishWorkout();
      return;
    }
    setCurrentRound(r => r + 1);
    setCurrentExerciseIndex(0);
    setPhase('rest');
    setTimeLeft(restSecs);
  }, [currentRound, totalRounds, restSecs, finishWorkout]);

  useEffect(() => {
    if (phase === 'done') return;
    if (paused || phase === 'ready') {
      stopTimer();
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          if (phase === 'work') {
            advanceRound();
            return restSecs;
          } else if (phase === 'rest') {
            haptic('medium');
            setPhase('work');
            setCurrentExerciseIndex(0);
            setTimeLeft(workSecs);
            return workSecs;
          }
        }
        if (t === 30) haptic('light');
        return t - 1;
      });
    }, 1000);
    return stopTimer;
  }, [phase, paused, advanceRound]);

  const countExerciseReps = useCallback(() => {
    const reps = currentExercises.reduce((sum, ex) => {
      const repStr = profile?.level === 'beginner'
        ? ex.reps.beginner
        : profile?.level === 'advanced'
        ? ex.reps.advanced
        : ex.reps.intermediate;
      const match = repStr.match(/\d+/);
      return sum + (match ? parseInt(match[0]) : 10);
    }, 0);
    setTotalReps(r => r + reps);
  }, [currentExercises, profile]);

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setPhase('work');
    setCurrentExerciseIndex(0);
    setTimeLeft(workSecs);
    haptic('medium');
  };

  const handleNextMove = () => {
    haptic('light');
    if (currentExerciseIndex < currentExercises.length - 1) {
      setCurrentExerciseIndex(i => i + 1);
    } else {
      countExerciseReps();
      advanceRound();
    }
  };

  const handleNextRound = () => {
    countExerciseReps();
    advanceRound();
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerStr = `${minutes}:${String(seconds).padStart(2, '0')}`;
  const isWarning = timeLeft <= 30 && phase === 'work';

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const getRepCount = (ex: typeof activeExercise) => {
    if (!ex) return '';
    return profile?.level === 'beginner'
      ? ex.reps.beginner
      : profile?.level === 'advanced'
      ? ex.reps.advanced
      : ex.reps.intermediate;
  };

  const isLastExercise = currentExerciseIndex === currentExercises.length - 1;

  return (
    <View style={[styles.container, { paddingTop: topPad + 8, paddingBottom: botPad }]}>
      {/* Atmospheric warm radial behind timer area */}
      <View style={styles.atmosphericGlow} pointerEvents="none" />

      {/* Round tracker — glass panel */}
      <View style={styles.progressArea}>
        <RoundProgressBar
          totalRounds={totalRounds}
          currentRound={currentRound}
          isRest={phase === 'rest'}
        />
      </View>

      {/* READY PHASE */}
      {phase === 'ready' && (
        <>
          <View style={styles.timerArea}>
            <View style={styles.phaseBadge}>
              <Text style={styles.phaseBadgeText}>READY</Text>
            </View>
            <Text style={styles.timer}>
              {`${Math.floor(workSecs / 60)}:00`}
            </Text>
            <Text style={styles.timerHint}>tap start to begin</Text>
          </View>

          <ScrollView
            style={styles.exerciseArea}
            contentContainerStyle={styles.exerciseContent}
            showsVerticalScrollIndicator={false}
            scrollEnabled={currentExercises.length > 3}
          >
            {currentExercises.map((ex, i) => (
              <View key={ex.id} style={[styles.exerciseRow, i === 0 && styles.exerciseRowFirst]}>
                <LinearGradient
                  colors={[Colors.championGold, Colors.arenaGold]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.exerciseAccent}
                />
                <View style={styles.exerciseInfo}>
                  <Text style={styles.exerciseName}>{ex.name.toUpperCase()}</Text>
                  <Text style={styles.exerciseCat}>{ex.category.toUpperCase()}</Text>
                </View>
                <Text style={styles.exerciseReps}>{getRepCount(ex)}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.controls}>
            <GoldButton label="START" onPress={handleStart} style={styles.primaryControl} />
          </View>
        </>
      )}

      {/* WORK PHASE — cinematic hero layout */}
      {phase === 'work' && activeExercise && (
        <>
          <View style={styles.heroContainer}>
            <Image
              source={{ uri: activeExercise.imageUrl ?? 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80' }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(8,5,0,0.72)', Colors.arenaBlack]}
              style={styles.heroGradient}
              locations={[0, 0.5, 1]}
            />
            {/* Warm radial glow behind timer area */}
            <View style={styles.heroRadialGlow} pointerEvents="none" />

            <View style={styles.heroOverlay}>
              {/* Phase badge */}
              <View style={[styles.phaseBadge, styles.phaseBadgeWork]}>
                <Text style={[styles.phaseBadgeText, isWarning && styles.phaseBadgeWarning]}>
                  {isWarning ? '⚡ PUSH IT' : 'WORK'}
                </Text>
              </View>
              {/* Dominant timer */}
              <Text style={[styles.heroTimer, isWarning && styles.timerWarning]}>
                {timerStr}
              </Text>
              {/* Exercise name — commanding */}
              <Text style={styles.heroExerciseName}>{activeExercise.name.toUpperCase()}</Text>
              <Text style={styles.heroReps}>{getRepCount(activeExercise)}</Text>
              {activeExercise.scaler ? (
                <Text style={styles.heroScaler}>{activeExercise.scaler}</Text>
              ) : null}
            </View>
          </View>

          {/* Pagination dots */}
          {currentExercises.length > 1 && (
            <View style={styles.dotsRow}>
              {currentExercises.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    i === currentExerciseIndex && styles.dotActive,
                    i < currentExerciseIndex && styles.dotDone,
                  ]}
                />
              ))}
            </View>
          )}

          {/* Controls */}
          <View style={styles.controls}>
            <View style={styles.controlRow}>
              <GoldButton
                label={paused ? 'RESUME' : 'PAUSE'}
                onPress={() => setPaused(p => !p)}
                style={styles.pauseBtn}
              />
              {isLastExercise && currentRound >= totalRounds ? (
                <GoldButton
                  label="FINISH"
                  variant="danger"
                  onPress={finishWorkout}
                  style={styles.nextBtn}
                />
              ) : (
                <GoldButton
                  label="NEXT MOVE"
                  variant="ghost"
                  onPress={handleNextMove}
                  style={styles.nextBtn}
                />
              )}
            </View>
          </View>
        </>
      )}

      {/* REST PHASE */}
      {phase === 'rest' && (
        <>
          <View style={styles.restArea}>
            <View style={[styles.phaseBadge, { alignSelf: 'flex-start' }]}>
              <Text style={[styles.phaseBadgeText, { color: Colors.stoneGrey }]}>REST</Text>
            </View>
            <Text style={[styles.timer, styles.restTimer]}>{timerStr}</Text>
            {nextRoundFirstExercise && (
              <View style={styles.nextUpRow}>
                <Text style={styles.nextUpLabel}>NEXT UP</Text>
                <Text style={styles.nextUpName}>{nextRoundFirstExercise.name.toUpperCase()}</Text>
                <Text style={styles.nextUpReps}>{getRepCount(nextRoundFirstExercise)}</Text>
              </View>
            )}
          </View>

          <View style={styles.controls}>
            <View style={styles.controlRow}>
              <GoldButton
                label={paused ? 'RESUME' : 'PAUSE'}
                onPress={() => setPaused(p => !p)}
                style={styles.pauseBtn}
              />
              {currentRound < totalRounds ? (
                <GoldButton
                  label="NEXT ROUND"
                  variant="ghost"
                  onPress={handleNextRound}
                  style={styles.nextBtn}
                />
              ) : (
                <GoldButton
                  label="FINISH"
                  variant="danger"
                  onPress={finishWorkout}
                  style={styles.nextBtn}
                />
              )}
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    paddingHorizontal: 22,
    gap: 16,
  },
  atmosphericGlow: {
    position: 'absolute',
    top: 60,
    left: -40,
    right: -40,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(200,134,10,0.06)',
  },
  progressArea: {},

  /* Phase badge — oversized capsule */
  phaseBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,192,3,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,192,3,0.30)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 6,
  },
  phaseBadgeWork: {
    alignSelf: 'auto',
    marginBottom: 6,
  },
  phaseBadgeText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 12,
    letterSpacing: 3,
    color: Colors.arenaGold,
    textTransform: 'uppercase',
  },
  phaseBadgeWarning: {
    color: '#FF6060',
  },

  /* Timer (ready/rest phases) */
  timerArea: {
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  timer: {
    ...Typography.heroTimer,
    color: Colors.white,
    textShadowColor: 'rgba(255,192,3,0.20)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 16,
  },
  restTimer: {
    color: Colors.stoneGrey,
    textShadowColor: 'transparent',
  },
  timerWarning: {
    color: '#E84040',
    textShadowColor: 'rgba(232,64,64,0.35)',
  },
  timerHint: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    color: Colors.stoneGrey,
    marginTop: 8,
    letterSpacing: 0.5,
  },

  /* Hero image for work phase */
  heroContainer: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
  },
  heroRadialGlow: {
    position: 'absolute',
    bottom: 80,
    left: '20%',
    right: '20%',
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(200,134,10,0.07)',
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    gap: 4,
  },
  heroTimer: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 72,
    color: Colors.white,
    letterSpacing: -3,
    lineHeight: 70,
    textShadowColor: 'rgba(255,192,3,0.30)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 20,
  },
  heroExerciseName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 40,
    color: Colors.white,
    letterSpacing: 1.5,
    lineHeight: 42,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroReps: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 24,
    color: Colors.championGold,
    letterSpacing: 1,
    textShadowColor: 'rgba(255,192,3,0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  heroScaler: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    color: Colors.stoneGrey,
    letterSpacing: 0.3,
    marginTop: 2,
  },

  /* Pagination dots */
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 2,
  },
  dot: {
    width: 6,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  dotActive: {
    backgroundColor: Colors.arenaGold,
    width: 20,
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 4,
  },
  dotDone: {
    backgroundColor: Colors.stoneGrey,
  },

  /* Rest phase area */
  restArea: {
    flex: 1,
    alignItems: 'flex-start',
    paddingVertical: 4,
  },

  /* Next up (rest phase) */
  nextUpRow: {
    marginTop: 20,
    gap: 4,
    borderLeftWidth: 2,
    borderLeftColor: Colors.stoneGrey,
    paddingLeft: 14,
  },
  nextUpLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 2.5,
    color: Colors.stoneGrey,
  },
  nextUpName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 30,
    color: Colors.white,
    letterSpacing: 0.8,
  },
  nextUpReps: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
    color: Colors.arenaGold,
    letterSpacing: 0.5,
  },

  /* Exercises — glass card rows */
  exerciseArea: {
    flex: 1,
  },
  exerciseContent: {
    gap: 0,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 12,
  },
  exerciseRowFirst: {
    borderTopColor: 'transparent',
  },
  exerciseAccent: {
    width: 2,
    height: 28,
    borderRadius: 1,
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
  exerciseCat: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 10,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  exerciseReps: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    color: Colors.arenaGold,
    letterSpacing: 1,
  },

  /* Controls */
  controls: {
    gap: 10,
  },
  primaryControl: {},
  controlRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pauseBtn: {
    flex: 1,
  },
  nextBtn: {
    flex: 1,
  },
});
