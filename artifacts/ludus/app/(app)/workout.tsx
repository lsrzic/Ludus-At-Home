import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, BTN_RADIUS_PILL, getTopPad, getBotPad } from '@/constants/spacing';
import { Feather } from '@expo/vector-icons';
import RoundProgressBar from '@/components/RoundProgressBar';
import GoldButton from '@/components/GoldButton';
import SwapSheet from '@/components/SwapSheet';
import { useUser } from '@/context/UserContext';
import { useWorkout, formatPrescription, type WorkoutExercise } from '@/context/WorkoutContext';
import type { Exercise as ApiExercise, SwapSkipReason } from '@workspace/api-client-react';
import type { SessionFeedback } from '@/context/WorkoutContext';

const SKIP_REASON_OPTIONS: { id: SwapSkipReason; label: string }[] = [
  { id: 'hurts', label: 'Hurts' },
  { id: 'no_equipment', label: 'No gear' },
  { id: 'too_easy', label: 'Too easy' },
  { id: 'boring', label: 'Boring' },
];
const SKIP_PROMPT_TIMEOUT_MS = 6000;


type Phase = 'ready' | 'work' | 'rest' | 'done';

const ARC_SIZE = 280;
const ARC_STROKE = 4;
const ARC_RADIUS = (ARC_SIZE - ARC_STROKE) / 2;
const ARC_C = 2 * Math.PI * ARC_RADIUS;

function PhaseArc({
  progress,
  tone,
}: {
  progress: number;
  tone: 'work' | 'rest';
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  const dash = clamped * ARC_C;
  const color = tone === 'work' ? Colors.accent : Colors.inkDim;
  return (
    <Svg width={ARC_SIZE} height={ARC_SIZE}>
      <Circle
        cx={ARC_SIZE / 2}
        cy={ARC_SIZE / 2}
        r={ARC_RADIUS}
        fill="none"
        stroke={Colors.border}
        strokeWidth={ARC_STROKE}
      />
      <Circle
        cx={ARC_SIZE / 2}
        cy={ARC_SIZE / 2}
        r={ARC_RADIUS}
        fill="none"
        stroke={color}
        strokeWidth={ARC_STROKE}
        strokeDasharray={`${dash} ${ARC_C}`}
        strokeLinecap="round"
        rotation="-90"
        origin={`${ARC_SIZE / 2}, ${ARC_SIZE / 2}`}
      />
    </Svg>
  );
}

export default function WorkoutScreen() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { workout, setWorkout, setLastCompleted, setSubmittedFeedback } = useWorkout();
  const { addWorkoutHistory, submitFeedback, profile } = useUser();

  const [phase, setPhase] = useState<Phase>('ready');
  const [currentRound, setCurrentRound] = useState(1);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [doneFeedback, setDoneFeedback] = useState<SessionFeedback | null>(null);
  const [doneFeedbackSaving, setDoneFeedbackSaving] = useState(false);
  const [doneFeedbackError, setDoneFeedbackError] = useState<string | null>(null);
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
  const upNextExercise = currentExercises[currentExerciseIndex + 1] ?? nextRoundFirstExercise;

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
    // Stay on the done phase — the feedback overlay will call navigateToVictory().
  }, [currentRound, totalRounds, profile, workout?.sessionId, addWorkoutHistory, haptic, setLastCompleted]);

  const DONE_FEEDBACK_OPTIONS: { value: SessionFeedback; label: string }[] = [
    { value: 'too_hard', label: 'Too hard' },
    { value: 'just_right', label: 'Just right' },
    { value: 'too_easy', label: 'Too easy' },
  ];

  const navigateToVictory = () => { router.replace('/victory'); };

  const handleDoneFeedback = async (f: SessionFeedback) => {
    if (doneFeedbackSaving) return;
    setDoneFeedback(f);
    setDoneFeedbackError(null);
    if (workout?.sessionId) {
      setDoneFeedbackSaving(true);
      try {
        await submitFeedback(workout.sessionId, f);
        // Scope feedback to this session's ID so the victory screen never
        // inherits a rating from a different session.
        setSubmittedFeedback({ sessionId: workout.sessionId, feedback: f });
      } catch {
        setDoneFeedbackError("Couldn't save your rating. Tap again to retry.");
        setDoneFeedbackSaving(false);
        return;
      }
      setDoneFeedbackSaving(false);
    }
    navigateToVictory();
  };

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

  // Arc progress: how much of this phase's window has elapsed (fills clockwise).
  const phaseTotal = phase === 'rest' ? restSecs : workSecs;
  const arcProgress = phaseTotal > 0 ? (phaseTotal - timeLeft) / phaseTotal : 0;

  return (
    <View style={styles.container}>

      {phase === 'ready' && (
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
      )}

      {phase === 'work' && activeExercise && (
        <View style={[styles.workContent, { paddingTop: topPad, paddingBottom: botPad }]}>

          <View style={styles.progressArea}>
            <RoundProgressBar
              totalRounds={totalRounds}
              currentRound={currentRound}
              isRest={false}
            />
          </View>

          {/* Big circular work arc that wraps the timer */}
          <View style={styles.arcWrap}>
            <PhaseArc progress={arcProgress} tone="work" />
            <View style={styles.arcCenter} pointerEvents="none">
              <Text
                style={[
                  styles.arcPhaseLabel,
                  isWarning && { color: Colors.danger },
                ]}
              >
                {isWarning ? 'PUSH IT' : 'WORK'}
              </Text>
              <Text
                style={[styles.arcTimer, isWarning && { color: Colors.danger }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {timerStr}
              </Text>
              <Text style={styles.arcSub}>
                Round {currentRound} · move {currentExerciseIndex + 1} of {currentExercises.length}
              </Text>
            </View>
          </View>

          {/* Soft surface card for the current move */}
          <View style={styles.moveCard}>
            <View style={styles.moveHeaderRow}>
              <View style={styles.moveHeaderLeft}>
                <Text style={styles.moveLabel}>Now</Text>
                <Text style={styles.moveName} numberOfLines={2}>{activeExercise.name}</Text>
              </View>
              <View style={styles.moveHeaderRight}>
                <Text style={styles.moveReps} numberOfLines={1}>
                  {getRepCount(activeExercise)}
                </Text>
                {activeExercise.scaler ? (
                  <Text style={styles.moveScaler} numberOfLines={1}>{activeExercise.scaler}</Text>
                ) : null}
              </View>
            </View>

            {(upNextExercise || currentExercises.length > 1) && (
              <>
                <View style={styles.moveDivider} />
                <View style={styles.moveFooterRow}>
                  {upNextExercise ? (
                    <View style={styles.upNextWrap}>
                      <Text style={styles.upNextLabel}>Up next</Text>
                      <Text style={styles.upNextName} numberOfLines={1}>
                        {upNextExercise.name} · {getRepCount(upNextExercise)}
                      </Text>
                    </View>
                  ) : <View style={{ flex: 1 }} />}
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
                </View>
              </>
            )}
          </View>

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

      {phase === 'done' && (
        <View style={[styles.doneOverlay, { paddingTop: topPad, paddingBottom: botPad }]}>
          <Text style={styles.doneTitleLabel}>Session complete</Text>
          <Text style={styles.donePrompt}>How did that feel?</Text>
          <View style={styles.doneFeedbackRow}>
            {DONE_FEEDBACK_OPTIONS.map(opt => {
              const isSelected = doneFeedback === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => handleDoneFeedback(opt.value)}
                  disabled={doneFeedbackSaving}
                  style={({ pressed }) => [
                    styles.doneFeedbackBtn,
                    isSelected && styles.doneFeedbackBtnSelected,
                    pressed && { opacity: 0.75 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={opt.label}
                >
                  <Text style={[styles.doneFeedbackBtnText, isSelected && styles.doneFeedbackBtnTextSelected]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {doneFeedbackError && (
            <Text style={styles.doneFeedbackError}>{doneFeedbackError}</Text>
          )}
          <Pressable
            onPress={navigateToVictory}
            style={({ pressed }) => [styles.doneSkipBtn, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
          >
            <Text style={styles.doneSkipText}>Skip →</Text>
          </Pressable>
        </View>
      )}

      {phase === 'rest' && (
        <View style={[styles.restContent, { paddingTop: topPad, paddingBottom: botPad }]}>
          <View style={styles.progressArea}>
            <RoundProgressBar
              totalRounds={totalRounds}
              currentRound={currentRound}
              isRest={true}
            />
          </View>

          {/* Rest arc — same wrapper, muted tone */}
          <View style={styles.arcWrap}>
            <PhaseArc progress={arcProgress} tone="rest" />
            <View style={styles.arcCenter} pointerEvents="none">
              <Text style={[styles.arcPhaseLabel, { color: Colors.muted }]}>REST</Text>
              <Text
                style={[styles.arcTimer, { color: Colors.muted }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {timerStr}
              </Text>
              <Text style={styles.arcSub}>Round {currentRound} of {totalRounds}</Text>
            </View>
          </View>

          {nextRoundFirstExercise && (
            <View style={styles.moveCard}>
              <View style={styles.moveHeaderRow}>
                <View style={styles.moveHeaderLeft}>
                  <Text style={styles.moveLabel}>Up next</Text>
                  <Text style={styles.moveName} numberOfLines={2}>{nextRoundFirstExercise.name}</Text>
                </View>
                <View style={styles.moveHeaderRight}>
                  <Text style={styles.moveReps} numberOfLines={1}>
                    {getRepCount(nextRoundFirstExercise)}
                  </Text>
                </View>
              </View>
            </View>
          )}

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
  timerHint: { ...Typography.caption, color: Colors.muted, marginTop: 4 },
  phasePill: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.accentDim, borderWidth: 1,
    borderColor: Colors.accent, borderRadius: BTN_RADIUS_PILL,
    paddingHorizontal: 14, paddingVertical: 5, marginBottom: 6,
  },
  phasePillText: { ...Typography.label, color: Colors.accent },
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
  restContent: { flex: 1, paddingHorizontal: H_PAD, gap: 16 },

  /* Phase arc that wraps the timer (work + rest share the layout) */
  arcWrap: {
    width: ARC_SIZE,
    height: ARC_SIZE,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
    position: 'relative',
  },
  arcCenter: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  arcPhaseLabel: {
    ...Typography.label,
    color: Colors.accent,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  arcTimer: {
    ...Typography.display,
    color: Colors.white,
  },
  arcSub: {
    ...Typography.bodySm,
    color: Colors.muted,
    marginTop: 6,
  },

  /* Soft surface card for current move */
  moveCard: {
    backgroundColor: Colors.surface,
    borderRadius: CARD_RADIUS,
    padding: 20,
  },
  moveHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
  },
  moveHeaderLeft: { flex: 1, gap: 4 },
  moveHeaderRight: { alignItems: 'flex-end', gap: 2 },
  moveLabel: { ...Typography.label, color: Colors.muted },
  moveName: { ...Typography.title, fontSize: 22, lineHeight: 26, color: Colors.white },
  moveReps: { ...Typography.title, fontSize: 22, lineHeight: 26, color: Colors.white },
  moveScaler: { ...Typography.label, color: Colors.muted },
  moveDivider: { height: 1, backgroundColor: Colors.border, marginVertical: 14 },
  moveFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  upNextWrap: { flex: 1, gap: 2 },
  upNextLabel: { ...Typography.label, color: Colors.muted },
  upNextName: { ...Typography.bodySm, color: Colors.white },

  dotsRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border },
  dotActive: { backgroundColor: Colors.white },
  dotDone: { backgroundColor: Colors.accent },

  controls: { gap: 10, marginTop: 'auto' },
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

  /* Done-phase feedback overlay */
  doneOverlay: {
    flex: 1,
    paddingHorizontal: H_PAD,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  doneTitleLabel: {
    ...Typography.label,
    color: Colors.muted,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  donePrompt: {
    ...Typography.title,
    color: Colors.white,
    textAlign: 'center',
  },
  doneFeedbackRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  doneFeedbackBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: BTN_RADIUS_PILL,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  doneFeedbackBtnSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentDim,
  },
  doneFeedbackBtnText: {
    ...Typography.bodySm,
    color: Colors.muted,
  },
  doneFeedbackBtnTextSelected: {
    color: Colors.accent,
  },
  doneFeedbackError: {
    ...Typography.label,
    color: Colors.danger,
    textAlign: 'center',
  },
  doneSkipBtn: {
    marginTop: 4,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  doneSkipText: {
    ...Typography.label,
    color: Colors.inkDim,
  },
});
