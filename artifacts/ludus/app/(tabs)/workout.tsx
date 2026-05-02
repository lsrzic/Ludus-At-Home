import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, BTN_H, CARD_RADIUS, BTN_RADIUS_PILL, Radius } from '@/constants/spacing';
import { Feather } from '@expo/vector-icons';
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
    <View style={styles.container}>

      {/* ── READY PHASE ── */}
      {phase === 'ready' && (
        <View style={StyleSheet.absoluteFillObject}>
          {/* Atmospheric background */}
          <ExpoImage
            source={require('@/assets/images/hero-weights.png')}
            style={StyleSheet.absoluteFillObject}
            contentFit="cover"
          />
          <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />
          <LinearGradient
            colors={Colors.gradient.heroScrimLight}
            locations={[0, 0.4, 0.85]}
            style={StyleSheet.absoluteFillObject}
          />

          {/* Content */}
          <View style={[styles.readyContent, { paddingTop: topPad, paddingBottom: botPad }]}>
            {/* Round tracker */}
            <View style={styles.progressArea}>
              <RoundProgressBar
                totalRounds={totalRounds}
                currentRound={currentRound}
                isRest={false}
              />
            </View>

            {/* Timer block */}
            <View style={styles.readyTimerBlock}>
              <View style={styles.phasePill}>
                <Text style={styles.phasePillText}>READY</Text>
              </View>
              <Text style={styles.timer}>{`${Math.floor(workSecs / 60)}:00`}</Text>
              <Text style={styles.timerHint}>tap start to begin</Text>
            </View>

            {/* Exercise list — cards with thumbnails */}
            <ScrollView
              style={styles.exerciseArea}
              contentContainerStyle={styles.exerciseContent}
              showsVerticalScrollIndicator={false}
              scrollEnabled={currentExercises.length > 3}
            >
              {currentExercises.map((ex, i) => (
                <View key={ex.id} style={styles.exerciseCard}>
                  {/* Accent strip — crimson */}
                  <View style={styles.exerciseAccent} />
                  {/* Thumbnail */}
                  <View style={styles.thumbWrap}>
                    <ExpoImage
                      source={{ uri: ex.imageUrl }}
                      style={styles.thumb}
                      contentFit="cover"
                    />
                    <View style={styles.thumbScrim} />
                  </View>
                  {/* Name + category */}
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName} numberOfLines={1} ellipsizeMode="tail">
                      {ex.name.toUpperCase()}
                    </Text>
                    <Text style={styles.exerciseCat} numberOfLines={1}>
                      {ex.category.toUpperCase()}
                    </Text>
                  </View>
                  {/* Reps */}
                  <Text style={styles.exerciseReps} numberOfLines={1}>{getRepCount(ex)}</Text>
                </View>
              ))}
            </ScrollView>

            {/* START button */}
            <View style={styles.controls}>
              <Pressable
                onPress={handleStart}
                style={({ pressed }) => [styles.startBtn, { opacity: pressed ? 0.88 : 1, transform: [{ scale: pressed ? 0.975 : 1 }] }]}
              >
                <Text style={styles.startBtnText}>START</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* ── WORK PHASE ── */}
      {phase === 'work' && activeExercise && (
        <View style={StyleSheet.absoluteFillObject}>
          <View style={[styles.workContent, { paddingTop: topPad, paddingBottom: botPad }]}>

            {/* Round tracker */}
            <View style={styles.progressArea}>
              <RoundProgressBar
                totalRounds={totalRounds}
                currentRound={currentRound}
                isRest={false}
              />
            </View>

            {/* Hero image card */}
            <View style={styles.heroContainer}>
              <Image
                source={{ uri: activeExercise.imageUrl ?? 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80' }}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <LinearGradient
                colors={Colors.gradient.warmFadeMd}
                style={styles.heroGradient}
                locations={[0, 0.5, 1]}
              />

              <View style={styles.heroOverlay}>
                <View style={[styles.phasePill, isWarning && styles.phasePillWarning]}>
                  {isWarning && (
                    <Feather
                      name="zap"
                      size={11}
                      color={Colors.danger}
                      style={{ marginRight: 4 }}
                    />
                  )}
                  <Text style={[styles.phasePillText, isWarning && styles.phasePillTextWarning]}>
                    {isWarning ? 'PUSH IT' : 'WORK'}
                  </Text>
                </View>
                <Text
                  style={[styles.heroTimer, isWarning && styles.timerWarning]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                >
                  {timerStr}
                </Text>
                <Text
                  style={styles.heroExerciseName}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  minimumFontScale={0.65}
                >
                  {activeExercise.name.toUpperCase()}
                </Text>
                <Text style={styles.heroReps} numberOfLines={1}>{getRepCount(activeExercise)}</Text>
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
          </View>
        </View>
      )}

      {/* ── REST PHASE ── */}
      {phase === 'rest' && (
        <View style={StyleSheet.absoluteFillObject}>
          {/* Next exercise image as atmospheric background */}
          {nextRoundFirstExercise?.imageUrl && (
            <>
              <ExpoImage
                source={{ uri: nextRoundFirstExercise.imageUrl }}
                style={StyleSheet.absoluteFillObject}
                contentFit="cover"
              />
              <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFillObject} />
            </>
          )}
          <LinearGradient
            colors={Colors.gradient.heroScrimDeep}
            locations={[0, 0.5, 1]}
            style={StyleSheet.absoluteFillObject}
          />

          <View style={[styles.restContent, { paddingTop: topPad, paddingBottom: botPad }]}>
            <View style={styles.progressArea}>
              <RoundProgressBar
                totalRounds={totalRounds}
                currentRound={currentRound}
                isRest={true}
              />
            </View>

            <View style={styles.restArea}>
              <View style={styles.phasePill}>
                <Text style={[styles.phasePillText, { color: Colors.muted }]}>REST</Text>
              </View>
              <Text style={[styles.timer, styles.restTimer]}>{timerStr}</Text>

              {nextRoundFirstExercise && (
                <View style={styles.nextUpBlock}>
                  <Text style={styles.nextUpLabel}>NEXT UP</Text>
                  <View style={styles.nextUpAccent} />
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
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },

  /* ── READY ── */
  readyContent: {
    flex: 1,
    paddingHorizontal: H_PAD,
    gap: 16,
  },
  progressArea: {},
  readyTimerBlock: {
    gap: 4,
  },
  timer: {
    ...Typography.heroTimer,
    color: Colors.white,
  },
  restTimer: {
    color: Colors.muted,
  },
  timerHint: {
    ...Typography.timerHint,
    color: Colors.muted,
    marginTop: 4,
  },

  /* Phase pill */
  phasePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.glass.tintCrimson,
    borderWidth: 1,
    borderColor: Colors.glass.activeCrimsonBorder,
    borderRadius: BTN_RADIUS_PILL,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 6,
  },
  phasePillWarning: {
    backgroundColor: Colors.warn.fill,
    borderColor: Colors.warn.border,
  },
  phasePillText: {
    ...Typography.tag,
    color: Colors.crimson,
    textTransform: 'uppercase',
  },
  phasePillTextWarning: {
    color: Colors.danger,
  },

  /* Exercise cards in ready phase */
  exerciseArea: { flex: 1 },
  exerciseContent: { gap: 8 },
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
  exerciseAccent: {
    width: 3,
    alignSelf: 'stretch',
    backgroundColor: Colors.crimson,
    opacity: 0.70,
  },
  thumbWrap: {
    width: 64,
    height: 64,
    flexShrink: 0,
  },
  thumb: {
    width: 64,
    height: 64,
  },
  thumbScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.overlayLight,
  },
  exerciseInfo: {
    flex: 1,
    gap: 3,
    paddingVertical: 12,
  },
  exerciseName: {
    ...Typography.exerciseName,
    color: Colors.white,
    lineHeight: 18,
  },
  exerciseCat: {
    ...Typography.exerciseCat,
    color: Colors.muted,
    textTransform: 'uppercase',
  },
  exerciseReps: {
    ...Typography.exerciseRepsSm,
    color: Colors.muted,
  },

  /* START button */
  startBtn: {
    height: BTN_H,
    backgroundColor: Colors.white,
    borderRadius: BTN_RADIUS_PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnText: {
    ...Typography.buttonLabel,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },

  /* ── WORK ── */
  workContent: {
    flex: 1,
    paddingHorizontal: H_PAD,
    gap: 16,
  },
  heroContainer: {
    flex: 1,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.border,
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
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    gap: 4,
  },
  heroTimer: {
    ...Typography.heroTimer72,
    color: Colors.white,
  },
  timerWarning: {
    color: Colors.crimson,
  },
  heroExerciseName: {
    ...Typography.heroExerciseName,
    color: Colors.white,
  },
  heroReps: {
    ...Typography.heroRepsNum,
    color: Colors.crimson,
  },
  heroScaler: {
    ...Typography.heroScaler,
    color: Colors.muted,
    marginTop: 2,
  },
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
    backgroundColor: Colors.crimson,
    width: 20,
  },
  dotDone: {
    backgroundColor: Colors.stoneGrey,
  },

  /* ── REST ── */
  restContent: {
    flex: 1,
    paddingHorizontal: H_PAD,
    gap: 16,
  },
  restArea: {
    flex: 1,
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  nextUpBlock: {
    marginTop: 28,
    gap: 6,
  },
  nextUpLabel: {
    ...Typography.label,
    color: Colors.muted,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  nextUpAccent: {
    width: 32,
    height: 2,
    backgroundColor: Colors.gold,
    borderRadius: 1,
    marginBottom: 8,
  },
  nextUpName: {
    ...Typography.statNextUp,
    color: Colors.white,
  },
  nextUpReps: {
    ...Typography.statSmall,
    color: Colors.gold,
    marginTop: 4,
  },

  /* Shared controls */
  controls: { gap: 10 },
  controlRow: { flexDirection: 'row', gap: 10 },
  pauseBtn: { flex: 1 },
  nextBtn: { flex: 1 },
});
