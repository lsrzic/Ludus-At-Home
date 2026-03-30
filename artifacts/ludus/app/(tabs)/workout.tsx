import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CategoryColor, Colors } from '@/constants/colors';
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
  const [timeLeft, setTimeLeft] = useState(workout?.workSeconds ?? 240);
  const [paused, setPaused] = useState(false);
  const [totalReps, setTotalReps] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  const totalRounds = workout?.rounds.length ?? 8;
  const currentExercises = workout?.rounds[currentRound - 1]?.exercises ?? [];
  const workSecs = workout?.workSeconds ?? 240;
  const restSecs = workout?.restSeconds ?? 60;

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
    setTimeLeft(workSecs);
    haptic('medium');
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

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <View style={styles.progressArea}>
        <RoundProgressBar
          totalRounds={totalRounds}
          currentRound={currentRound}
          isRest={phase === 'rest'}
        />
      </View>

      <View style={styles.timerArea}>
        <Text style={[styles.timer, isWarning && styles.timerWarning]}>
          {phase === 'ready' ? `${Math.floor(workSecs / 60)}:00` : timerStr}
        </Text>
        {phase === 'rest' && (
          <Text style={styles.restLabel}>REST</Text>
        )}
        {phase === 'ready' && (
          <Text style={styles.readyLabel}>TAP START TO BEGIN</Text>
        )}
      </View>

      <ScrollView
        style={styles.exerciseArea}
        contentContainerStyle={styles.exerciseContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={currentExercises.length > 3}
      >
        {(phase === 'rest' ? (workout?.rounds[currentRound]?.exercises ?? currentExercises) : currentExercises).map((ex, i) => (
          <View key={ex.id} style={styles.exerciseCard}>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{ex.name.toUpperCase()}</Text>
              <View style={[styles.catTag, { backgroundColor: CategoryColor[ex.category] + '22' }]}>
                <Text style={[styles.catText, { color: CategoryColor[ex.category] }]}>
                  {ex.category.toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.exerciseReps}>
              {profile?.level === 'beginner'
                ? ex.reps.beginner
                : profile?.level === 'advanced'
                ? ex.reps.advanced
                : ex.reps.intermediate}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.controls}>
        {phase === 'ready' && (
          <GoldButton label="START" onPress={handleStart} style={styles.primaryControl} />
        )}
        {(phase === 'work' || phase === 'rest') && (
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
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    padding: 20,
    gap: 16,
  },
  progressArea: {},
  timerArea: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  timer: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 80,
    color: Colors.white,
    letterSpacing: -2,
    lineHeight: 90,
  },
  timerWarning: {
    color: Colors.forgeRed,
  },
  restLabel: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 14,
    letterSpacing: 4,
    color: Colors.steelBlue,
    marginTop: 4,
  },
  readyLabel: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 12,
    letterSpacing: 2.5,
    color: Colors.stoneGrey,
    marginTop: 4,
  },
  exerciseArea: {
    flex: 1,
  },
  exerciseContent: {
    gap: 10,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.iron,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exerciseInfo: {
    flex: 1,
    gap: 4,
  },
  exerciseName: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 15,
    color: Colors.white,
    letterSpacing: 0.8,
  },
  catTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  catText: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 9,
    letterSpacing: 1,
  },
  exerciseReps: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 18,
    color: Colors.arenaGold,
  },
  controls: {
    gap: 12,
  },
  primaryControl: {
    width: '100%',
  },
  controlRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pauseBtn: {
    flex: 2,
  },
  nextBtn: {
    flex: 1,
  },
});
