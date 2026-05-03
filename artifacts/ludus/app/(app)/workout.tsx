import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, BTN_RADIUS_PILL, Radius, getTopPad, getBotPad } from '@/constants/spacing';
import { Feather } from '@expo/vector-icons';
import RoundProgressBar from '@/components/RoundProgressBar';
import GoldButton from '@/components/GoldButton';
import SwapSheet from '@/components/SwapSheet';
import { useUser } from '@/context/UserContext';
import { useWorkout, formatPrescription, type WorkoutExercise } from '@/context/WorkoutContext';
import type { Exercise as ApiExercise, SwapSkipReason } from '@workspace/api-client-react';

const SKIP_REASON_OPTIONS: { id: SwapSkipReason; label: string }[] = [
  { id: 'hurts', label: 'Hurts' },
  { id: 'no_equipment', label: 'No gear' },
  { id: 'too_easy', label: 'Too easy' },
  { id: 'boring', label: 'Boring' },
];
const SKIP_PROMPT_TIMEOUT_MS = 6000;


type Phase = 'ready' | 'work' | 'rest' | 'done';

export default function WorkoutScreen() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { workout, setWorkout, setLastCompleted } = useWorkout();
  const { addWorkoutHistory, profile } = useUser();

  const [phase, setPhase] = useState<Phase>('ready');
  const [currentRound, setCurrentRound] = useState(1);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(workout?.workSeconds ?? 240);
  const [paused, setPaused] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);
  // After Skip, surface a one-tap prompt so the user can tell Coach L why.
  // Tracks which (round,slot) we're prompting about so the chip tap updates
  // the matching record (markSkipped has already written the slot, so the
  // resultsRef entry exists when the chip is tapped). Swaps collect reason
  // up front in SwapSheet, which sends it on the /substitute call — no
  // post-action prompt needed.
  const [reasonPrompt, setReasonPrompt] = useState<
    | { key: string; label: string }
    | null
  >(null);
  const reasonTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // When the user skips the final move of the final round, we defer the
  // session-complete POST + nav to /victory until the reason prompt is
  // resolved (chip tap, dismiss, or timeout). Otherwise the complete payload
  // is sent before the user has a chance to tag the skip.
  const pendingFinishRef = useRef(false);
  // Source of truth for completion totals lives in refs so that finishWorkout()
  // and the timer callback never read stale React state.
  const totalRepsRef = useRef(0);
  const [, setTotalRepsView] = useState(0); // forces re-render only when needed
  // Per-(round, slot) actual completed reps. Keyed by `${round}:${slot}` so
  // the same exercise appearing across multiple rounds keeps independent
  // records — skipping it in round 2 must not wipe a completion in round 1.
  const resultsRef = useRef<Map<string, { exerciseId: string; roundNumber: number; completedReps: number; loadKg?: number; skipped?: boolean; substitutedFor?: string; reason?: SwapSkipReason }>>(new Map());
  // Maps a current exercise id to the *true original* id it was substituted
  // for (chasing chains: X→X'→Y collapses to Y→X). Used to stamp
  // substitutedFor on every record of the replacement, in any round.
  const substitutionOriginRef = useRef<Map<string, string>>(new Map());
  // Dedup key per (round, slot) so the timer-expiry sweep cannot
  // double-count slots the user already advanced through manually.
  const recordedRef = useRef<Set<string>>(new Set());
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

  const recordExercise = useCallback((ex: WorkoutExercise, roundNum: number, slot: number) => {
    const key = `${roundNum}:${slot}`;
    if (recordedRef.current.has(key)) return; // dedupe per (round, slot)
    recordedRef.current.add(key);
    const reps = ex.prescription.reps;
    totalRepsRef.current += reps;
    setTotalRepsView(totalRepsRef.current);
    resultsRef.current.set(key, {
      exerciseId: ex.id,
      roundNumber: roundNum,
      completedReps: reps,
      loadKg: ex.prescription.loadKg ?? undefined,
      skipped: false,
      substitutedFor: substitutionOriginRef.current.get(ex.id),
    });
  }, []);

  // Mark a (round, slot) as visited+skipped: contributes 0 reps, but
  // dedupes so the timer sweep doesn't re-record it as completed.
  const markSkipped = useCallback((ex: WorkoutExercise, roundNum: number, slot: number) => {
    const key = `${roundNum}:${slot}`;
    if (recordedRef.current.has(key)) return;
    recordedRef.current.add(key);
    resultsRef.current.set(key, {
      exerciseId: ex.id,
      roundNumber: roundNum,
      completedReps: 0,
      skipped: true,
      substitutedFor: substitutionOriginRef.current.get(ex.id),
    });
  }, []);

  const finishWorkout = useCallback(async () => {
    stopTimer();
    setPhase('done');
    haptic('heavy');
    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const results = Array.from(resultsRef.current.values()).map((v) => ({
      exerciseId: v.exerciseId,
      roundNumber: v.roundNumber,
      completedReps: v.completedReps,
      loadKg: v.loadKg,
      skipped: v.skipped || undefined,
      substitutedFor: v.substitutedFor,
      reason: v.reason,
    }));
    const completedFlag = currentRound >= totalRounds;
    // Capture an authoritative snapshot of what the user just finished so the
    // victory screen and feedback target the *just-completed* session, not the
    // most-recent row in `history` (which can be stale across cache refetch).
    if (workout?.sessionId) {
      setLastCompleted({
        sessionId: workout.sessionId,
        totalReps: totalRepsRef.current,
        totalRounds: currentRound,
        durationSeconds: elapsed,
        plannedRounds: totalRounds,
        completed: completedFlag,
      });
    }
    await addWorkoutHistory({
      sessionId: workout?.sessionId,
      date: Date.now(),
      goal: profile?.goal ?? 'hybrid',
      level: profile?.level ?? 'intermediate',
      totalRounds: currentRound,
      totalReps: totalRepsRef.current,
      durationSeconds: elapsed,
      completed: completedFlag,
      results,
    });
    router.replace('/victory');
  }, [currentRound, totalRounds, profile, workout?.sessionId, addWorkoutHistory, haptic, setLastCompleted]);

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
  }, [currentRound, totalRounds, restSecs, finishWorkout, haptic]);

  useEffect(() => {
    if (phase === 'done') return;
    // Halt the timer while a reason chip prompt is open so a tick-driven
    // advanceRound()/finishWorkout() can't fire before the user has a chance
    // to tag the just-completed action. Resumes naturally when the prompt
    // is dismissed (chip tap, manual close, or auto-timeout).
    if (paused || phase === 'ready' || reasonPrompt) {
      stopTimer();
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          if (phase === 'work') {
            // Auto-record any unrecorded slots in this round (dedup key
            // prevents double-counting ones the user already advanced past).
            currentExercises.forEach((ex, slot) => recordExercise(ex, currentRound, slot));
            advanceRound();
            return restSecs;
          } else if (phase === 'rest') {
            haptic('medium');
            setPhase('work');
            // NOTE: do not reset currentExerciseIndex here. advanceRound()
            // already sets it to 0 when entering rest; the user may have
            // bumped it via Skip during rest, and we need to honor that
            // when work resumes.
            setTimeLeft(workSecs);
            return workSecs;
          }
        }
        if (t === 30) haptic('light');
        return t - 1;
      });
    }, 1000);
    return stopTimer;
  }, [phase, paused, reasonPrompt, advanceRound, currentExercises, currentRound, recordExercise, restSecs, workSecs, haptic]);

  // Guard against accidentally leaving an active workout (e.g. via system
  // back, gesture, or a future tab tap that propagates here). The 'ready'
  // and 'done' phases don't have anything to lose, so they pass through.
  useEffect(() => {
    const guarded = phase === 'work' || phase === 'rest';
    if (!guarded) return;
    const sub = navigation.addListener('beforeRemove', (e: any) => {
      e.preventDefault();
      const confirm = () => navigation.dispatch(e.data.action);
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.confirm('Leave this workout?\n\nYour progress so far will be lost.')) {
          confirm();
        }
        return;
      }
      Alert.alert(
        'Leave this workout?',
        'Your progress so far will be lost.',
        [
          { text: 'Stay', style: 'cancel' },
          { text: 'Leave', style: 'destructive', onPress: confirm },
        ],
      );
    });
    return sub;
  }, [navigation, phase]);

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setPhase('work');
    setCurrentExerciseIndex(0);
    setTimeLeft(workSecs);
    haptic('medium');
  };

  const handleNextMove = () => {
    haptic('light');
    if (activeExercise) recordExercise(activeExercise, currentRound, currentExerciseIndex);
    if (currentExerciseIndex < currentExercises.length - 1) {
      setCurrentExerciseIndex(i => i + 1);
    } else {
      advanceRound();
    }
  };

  // Resolve any deferred finish (final-skip case). Always runs after the
  // user resolves the reason prompt so the complete POST carries the chip
  // selection if one was made.
  const resolvePendingFinish = useCallback(() => {
    if (!pendingFinishRef.current) return;
    pendingFinishRef.current = false;
    finishWorkout();
  }, [finishWorkout]);

  const showReasonPrompt = useCallback((key: string, label: string) => {
    if (reasonTimerRef.current) clearTimeout(reasonTimerRef.current);
    setReasonPrompt({ key, label });
    reasonTimerRef.current = setTimeout(() => {
      setReasonPrompt(null);
      resolvePendingFinish();
    }, SKIP_PROMPT_TIMEOUT_MS);
  }, [resolvePendingFinish]);

  const applyReasonToPrompt = useCallback((reason: SwapSkipReason) => {
    if (!reasonPrompt) return;
    haptic('light');
    const cur = resultsRef.current.get(reasonPrompt.key);
    if (cur) resultsRef.current.set(reasonPrompt.key, { ...cur, reason });
    if (reasonTimerRef.current) clearTimeout(reasonTimerRef.current);
    setReasonPrompt(null);
    resolvePendingFinish();
  }, [reasonPrompt, haptic, resolvePendingFinish]);

  const dismissReasonPrompt = useCallback(() => {
    if (reasonTimerRef.current) clearTimeout(reasonTimerRef.current);
    setReasonPrompt(null);
    resolvePendingFinish();
  }, [resolvePendingFinish]);

  useEffect(() => {
    return () => {
      if (reasonTimerRef.current) clearTimeout(reasonTimerRef.current);
    };
  }, []);

  // Skip the current/upcoming exercise without recording reps. Works in both
  // work and rest phases — during rest it advances the index so when work
  // resumes, the skipped slot is bypassed.
  const handleSkip = useCallback(() => {
    haptic('medium');
    const skippedEx = activeExercise;
    const skippedRound = currentRound;
    const skippedSlot = currentExerciseIndex;
    if (skippedEx) markSkipped(skippedEx, skippedRound, skippedSlot);
    const isLastSlot = currentExerciseIndex >= currentExercises.length - 1;
    const isFinalSkip = isLastSlot && currentRound >= totalRounds;
    if (isFinalSkip) {
      // Defer the session-complete POST + nav to /victory until the user has
      // had a chance to tag the skip. The prompt's resolve paths (chip tap,
      // dismiss, timeout) all call resolvePendingFinish() → finishWorkout().
      pendingFinishRef.current = true;
    } else if (currentExerciseIndex < currentExercises.length - 1) {
      setCurrentExerciseIndex(i => i + 1);
    } else {
      advanceRound();
    }
    if (skippedEx) {
      showReasonPrompt(`${skippedRound}:${skippedSlot}`, `Skipped ${skippedEx.name}`);
    } else if (isFinalSkip) {
      // No exercise to attach a reason to (defensive); finish immediately.
      pendingFinishRef.current = false;
      finishWorkout();
    }
  }, [activeExercise, currentExerciseIndex, currentExercises.length, currentRound, totalRounds, markSkipped, advanceRound, haptic, showReasonPrompt, finishWorkout]);

  // Replace the current exercise in-place across every remaining round so the
  // user doesn't get the original back next round. Resets the work timer (if
  // currently in work) to give them a fresh window for the new movement.
  const handleSwapApplied = useCallback((replacement: ApiExercise, _swapReason?: SwapSkipReason) => {
    if (!workout || !activeExercise) return;
    const originalId = activeExercise.id;
    // Note: _swapReason was already sent to the server via the /substitute
    // call inside SwapSheet. The server logged a feedback_events row with
    // it, which the coach engine reads on the next session generation. No
    // local result mutation needed here — and crucially no post-swap chip
    // prompt, because there's no slot result record to attach to until the
    // user advances past this slot.
    // Resolve back to the very first id this slot held so substitutedFor on
    // every recorded round always points to the user's original prescription.
    const trueOrigin = substitutionOriginRef.current.get(originalId) ?? originalId;
    if (replacement.id !== trueOrigin) {
      substitutionOriginRef.current.set(replacement.id, trueOrigin);
    } else {
      // Swapping back to the original — drop any mapping for it.
      substitutionOriginRef.current.delete(replacement.id);
    }

    const newRounds = workout.rounds.map((r) => ({
      ...r,
      exercises: r.exercises.map((e) => (e.id === originalId ? replacement : e)),
    }));
    setWorkout({ ...workout, rounds: newRounds });

    // Reset the work timer so the user gets the full window for the new move.
    if (phase === 'work') {
      setTimeLeft(workSecs);
    }

  }, [workout, setWorkout, activeExercise, phase, workSecs]);

  const handleNextRound = () => {
    currentExercises.forEach((ex, slot) => recordExercise(ex, currentRound, slot));
    advanceRound();
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerStr = `${minutes}:${String(seconds).padStart(2, '0')}`;
  const isWarning = timeLeft <= 30 && phase === 'work';

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

  const getRepCount = (ex: WorkoutExercise | undefined) => {
    if (!ex) return '';
    return formatPrescription(ex.prescription);
  };

  const isLastExercise = currentExerciseIndex === currentExercises.length - 1;

  return (
    <View style={styles.container}>

      {phase === 'ready' && (
        <View style={StyleSheet.absoluteFillObject}>
          <ExpoImage
            source={require('@/assets/images/hero-weights.png')}
            style={StyleSheet.absoluteFillObject}
            contentFit="cover"
          />
          <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />
          <LinearGradient
            colors={Colors.gradient.heroScrim}
            locations={[0, 0.4, 0.85]}
            style={StyleSheet.absoluteFillObject}
          />

          <View style={[styles.readyContent, { paddingTop: topPad, paddingBottom: botPad }]}>
            <View style={styles.progressArea}>
              <RoundProgressBar
                totalRounds={totalRounds}
                currentRound={currentRound}
                isRest={false}
              />
            </View>

            <View style={styles.readyTimerBlock}>
              <View style={styles.phasePill}>
                <Text style={styles.phasePillText}>Ready</Text>
              </View>
              <Text style={styles.timer}>{`${Math.floor(workSecs / 60)}:00`}</Text>
              <Text style={styles.timerHint}>tap start to begin</Text>
            </View>

            <ScrollView
              style={styles.exerciseArea}
              contentContainerStyle={styles.exerciseContent}
              showsVerticalScrollIndicator={false}
              scrollEnabled={currentExercises.length > 3}
            >
              {currentExercises.map((ex) => (
                <View key={ex.id} style={styles.exerciseCard}>
                  <View style={styles.exerciseAccent} />
                  <View style={styles.thumbWrap}>
                    <ExpoImage
                      source={{ uri: ex.imageUrl }}
                      style={styles.thumb}
                      contentFit="cover"
                    />
                    <View style={styles.thumbScrim} />
                  </View>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName} numberOfLines={1} ellipsizeMode="tail">
                      {ex.name}
                    </Text>
                    <Text style={styles.exerciseCat} numberOfLines={1}>
                      {ex.category}
                    </Text>
                  </View>
                  <Text style={styles.exerciseReps} numberOfLines={1}>{getRepCount(ex)}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.controls}>
              <GoldButton
                label="Start"
                variant="primary"
                onPress={handleStart}
              />
            </View>
          </View>
        </View>
      )}

      {phase === 'work' && activeExercise && (
        <View style={StyleSheet.absoluteFillObject}>
          <View style={[styles.workContent, { paddingTop: topPad, paddingBottom: botPad }]}>

            <View style={styles.progressArea}>
              <RoundProgressBar
                totalRounds={totalRounds}
                currentRound={currentRound}
                isRest={false}
              />
            </View>

            <View style={styles.heroContainer}>
              <Image
                source={{ uri: activeExercise.imageUrl ?? 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80' }}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <LinearGradient
                colors={Colors.gradient.warmFade}
                style={styles.heroGradient}
                locations={[0, 0.5, 1]}
              />

              <View style={styles.heroOverlay}>
                <View style={[styles.phasePill, isWarning && styles.phasePillWarning]}>
                  {isWarning && (
                    <Feather name="zap" size={11} color={Colors.danger} style={{ marginRight: 4 }} />
                  )}
                  <Text style={[styles.phasePillText, isWarning && styles.phasePillTextWarning]}>
                    {isWarning ? 'Push it' : 'Work'}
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
                  {activeExercise.name}
                </Text>
                <Text style={styles.heroReps} numberOfLines={1}>{getRepCount(activeExercise)}</Text>
                {activeExercise.scaler ? (
                  <Text style={styles.heroScaler}>{activeExercise.scaler}</Text>
                ) : null}
              </View>
            </View>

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

            <View style={styles.controls}>
              <View style={styles.swapSkipRow}>
                <Pressable
                  onPress={() => { haptic('light'); setSwapOpen(true); }}
                  style={({ pressed }) => [styles.miniBtn, pressed && styles.miniBtnPressed]}
                  hitSlop={8}
                  accessibilityLabel="Swap exercise"
                >
                  <Feather name="refresh-cw" size={14} color={Colors.white} />
                  <Text style={styles.miniBtnText}>Swap</Text>
                </Pressable>
                <Pressable
                  onPress={handleSkip}
                  style={({ pressed }) => [styles.miniBtn, pressed && styles.miniBtnPressed]}
                  hitSlop={8}
                  accessibilityLabel="Skip exercise"
                >
                  <Feather name="skip-forward" size={14} color={Colors.white} />
                  <Text style={styles.miniBtnText}>Skip</Text>
                </Pressable>
              </View>
              <View style={styles.controlRow}>
                <GoldButton
                  label={paused ? 'Resume' : 'Pause'}
                  onPress={() => setPaused(p => !p)}
                  style={styles.pauseBtn}
                />
                {isLastExercise && currentRound >= totalRounds ? (
                  <GoldButton
                    label="Finish"
                    variant="danger"
                    onPress={() => { if (activeExercise) recordExercise(activeExercise, currentRound, currentExerciseIndex); finishWorkout(); }}
                    style={styles.nextBtn}
                  />
                ) : (
                  <GoldButton
                    label="Next move"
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

      <SwapSheet
        visible={swapOpen}
        onClose={() => setSwapOpen(false)}
        sessionId={workout?.sessionId ?? null}
        currentExerciseId={activeExercise?.id ?? null}
        currentExerciseName={activeExercise?.name ?? null}
        onSwapped={handleSwapApplied}
      />

      {reasonPrompt && (
        <View
          pointerEvents="box-none"
          style={[styles.reasonPromptWrap, { bottom: Math.max(insets.bottom, 16) + 96 }]}
        >
          <View style={styles.reasonPrompt}>
            <View style={styles.reasonPromptHeader}>
              <Text style={styles.reasonPromptTitle} numberOfLines={1}>
                {reasonPrompt.label} — tell Coach L why?
              </Text>
              <Pressable
                onPress={dismissReasonPrompt}
                hitSlop={10}
                accessibilityLabel="Dismiss reason prompt"
              >
                <Feather name="x" size={16} color={Colors.muted} />
              </Pressable>
            </View>
            <View style={styles.reasonPromptRow}>
              {SKIP_REASON_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.id}
                  onPress={() => applyReasonToPrompt(opt.id)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={`Reason: ${opt.label}`}
                  style={({ pressed }) => [
                    styles.reasonPromptChip,
                    pressed && styles.reasonPromptChipPressed,
                  ]}
                >
                  <Text style={styles.reasonPromptChipText}>{opt.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      )}

      {phase === 'rest' && (
        <View style={StyleSheet.absoluteFillObject}>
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
            colors={Colors.gradient.heroScrim}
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
                <Text style={[styles.phasePillText, { color: Colors.muted }]}>Rest</Text>
              </View>
              <Text style={[styles.timer, styles.restTimer]}>{timerStr}</Text>

              {nextRoundFirstExercise && (
                <View style={styles.nextUpBlock}>
                  <Text style={styles.nextUpLabel}>Next up</Text>
                  <View style={styles.nextUpAccent} />
                  <Text style={styles.nextUpName}>{nextRoundFirstExercise.name}</Text>
                  <Text style={styles.nextUpReps}>{getRepCount(nextRoundFirstExercise)}</Text>
                </View>
              )}
            </View>

            <View style={styles.controls}>
              {activeExercise && (
                <View style={styles.swapSkipRow}>
                  <Pressable
                    onPress={() => { haptic('light'); setSwapOpen(true); }}
                    style={({ pressed }) => [styles.miniBtn, pressed && styles.miniBtnPressed]}
                    hitSlop={8}
                    accessibilityLabel="Swap upcoming exercise"
                  >
                    <Feather name="refresh-cw" size={14} color={Colors.white} />
                    <Text style={styles.miniBtnText}>Swap</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSkip}
                    style={({ pressed }) => [styles.miniBtn, pressed && styles.miniBtnPressed]}
                    hitSlop={8}
                    accessibilityLabel="Skip upcoming exercise"
                  >
                    <Feather name="skip-forward" size={14} color={Colors.white} />
                    <Text style={styles.miniBtnText}>Skip</Text>
                  </Pressable>
                </View>
              )}
              <View style={styles.controlRow}>
                <GoldButton
                  label={paused ? 'Resume' : 'Pause'}
                  onPress={() => setPaused(p => !p)}
                  style={styles.pauseBtn}
                />
                {currentRound < totalRounds ? (
                  <GoldButton
                    label="Next round"
                    variant="ghost"
                    onPress={handleNextRound}
                    style={styles.nextBtn}
                  />
                ) : (
                  <GoldButton
                    label="Finish"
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
  container: { flex: 1, backgroundColor: Colors.arenaBlack },
  readyContent: { flex: 1, paddingHorizontal: H_PAD, gap: 16 },
  progressArea: {},
  readyTimerBlock: { gap: 4 },
  timer: { ...Typography.display, color: Colors.white },
  restTimer: { color: Colors.muted },
  timerHint: { ...Typography.caption, color: Colors.muted, marginTop: 4 },
  phasePill: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.accentDim, borderWidth: 1,
    borderColor: Colors.accent, borderRadius: BTN_RADIUS_PILL,
    paddingHorizontal: 14, paddingVertical: 5, marginBottom: 6,
  },
  phasePillWarning: { backgroundColor: Colors.warn.fill, borderColor: Colors.warn.border },
  phasePillText: { ...Typography.label, color: Colors.accent },
  phasePillTextWarning: { color: Colors.danger },
  exerciseArea: { flex: 1 },
  exerciseContent: { gap: 8 },
  exerciseCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.glass.baseFill, borderRadius: CARD_RADIUS,
    borderWidth: 1, borderColor: Colors.glass.borderSubtle,
    overflow: 'hidden', gap: 12, paddingRight: 14,
  },
  exerciseAccent: { width: 3, alignSelf: 'stretch', backgroundColor: Colors.accent, opacity: 0.70 },
  thumbWrap: { width: 64, height: 64, flexShrink: 0 },
  thumb: { width: 64, height: 64 },
  thumbScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: Colors.glass.overlayLight },
  exerciseInfo: { flex: 1, gap: 3, paddingVertical: 12 },
  exerciseName: { ...Typography.bodySm, color: Colors.white, lineHeight: 18 },
  exerciseCat: { ...Typography.label, color: Colors.muted },
  exerciseReps: { ...Typography.bodySm, color: Colors.muted },
  workContent: { flex: 1, paddingHorizontal: H_PAD, gap: 16 },
  heroContainer: {
    flex: 1, borderRadius: Radius.lg, overflow: 'hidden',
    position: 'relative', borderWidth: 1, borderColor: Colors.border,
  },
  heroImage: { width: '100%', height: '100%' },
  heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '70%' },
  heroOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, gap: 4 },
  heroTimer: { ...Typography.heroNumber, color: Colors.white },
  timerWarning: { color: Colors.accent },
  heroExerciseName: { ...Typography.title, color: Colors.white },
  heroReps: { ...Typography.title, color: Colors.accent },
  heroScaler: { ...Typography.caption, color: Colors.muted, marginTop: 2 },
  dotsRow: { flexDirection: 'row', gap: 6, justifyContent: 'center', paddingVertical: 2 },
  dot: { width: 6, height: 4, borderRadius: 2, backgroundColor: Colors.border },
  dotActive: { backgroundColor: Colors.accent, width: 20 },
  dotDone: { backgroundColor: Colors.inkDim },
  restContent: { flex: 1, paddingHorizontal: H_PAD, gap: 16 },
  restArea: { flex: 1, alignItems: 'flex-start', paddingVertical: 4 },
  nextUpBlock: { marginTop: 28, gap: 6 },
  nextUpLabel: { ...Typography.label, color: Colors.muted, marginBottom: 4 },
  nextUpAccent: { width: 32, height: 2, backgroundColor: Colors.accent, borderRadius: 1, marginBottom: 8 },
  nextUpName: { ...Typography.stat, color: Colors.white },
  nextUpReps: { ...Typography.bodySm, color: Colors.accent, marginTop: 4 },
  controls: { gap: 10 },
  controlRow: { flexDirection: 'row', gap: 10 },
  pauseBtn: { flex: 1 },
  nextBtn: { flex: 1 },
  swapSkipRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  miniBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: BTN_RADIUS_PILL,
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1, borderColor: Colors.glass.borderSubtle,
    minHeight: 40,
  },
  miniBtnPressed: { opacity: 0.7, borderColor: Colors.accent },
  miniBtnText: { ...Typography.label, color: Colors.white, letterSpacing: 1 },
  reasonPromptWrap: {
    position: 'absolute',
    left: H_PAD,
    right: H_PAD,
    alignItems: 'stretch',
  },
  reasonPrompt: {
    backgroundColor: Colors.glass.baseFill,
    borderColor: Colors.glass.borderSubtle,
    borderWidth: 1,
    borderRadius: CARD_RADIUS,
    padding: 12,
    gap: 10,
  },
  reasonPromptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reasonPromptTitle: {
    ...Typography.label,
    color: Colors.white,
    flex: 1,
  },
  reasonPromptRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reasonPromptChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    backgroundColor: Colors.glass.overlayLight,
  },
  reasonPromptChipPressed: { borderColor: Colors.accent, opacity: 0.85 },
  reasonPromptChipText: { ...Typography.label, color: Colors.white },
});
