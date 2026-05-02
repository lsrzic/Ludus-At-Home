import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, BTN_H, CARD_RADIUS, BTN_RADIUS_PILL } from '@/constants/spacing';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';
import { useGetCoachDebrief } from '@workspace/api-client-react';

type Feedback = 'too_hard' | 'just_right' | 'too_easy';

const FEEDBACK_OPTIONS: { value: Feedback; label: string }[] = [
  { value: 'too_hard',   label: 'TOO HARD'  },
  { value: 'just_right', label: 'JUST RIGHT' },
  { value: 'too_easy',   label: 'TOO EASY'  },
];

function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setValue(Math.round(target * progress));
      if (progress === 1) clearInterval(interval);
    }, 16);
    return () => clearInterval(interval);
  }, [target, duration]);
  return value;
}

function GlassCard({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  return (
    <View style={[styles.glassCardOuter, style]}>
      <BlurView intensity={24} tint="dark" style={StyleSheet.absoluteFillObject} />
      <View style={styles.glassCardFill} />
      <View style={styles.glassCardChildren}>{children}</View>
    </View>
  );
}

const RING_SIZE = 110;
const RING_STROKE = 6;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface SummaryCardProps {
  durationMins: number;
  durationSecs: number;
  calDisplay: number;
  repsDisplay: number;
  totalReps: number;
  rounds: number;
  totalRounds: number;
}

function SummaryCard({
  durationMins,
  durationSecs,
  calDisplay,
  repsDisplay,
  totalReps,
  rounds,
  totalRounds,
}: SummaryCardProps) {
  const completionFraction = totalRounds > 0 ? rounds / totalRounds : 0;
  const targetOffset = RING_CIRCUMFERENCE * (1 - completionFraction);

  const ringAnim = useRef(new Animated.Value(RING_CIRCUMFERENCE)).current;
  const repsBarAnim = useRef(new Animated.Value(0)).current;
  const roundsBarAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(ringAnim, {
        toValue: targetOffset,
        duration: 1400,
        useNativeDriver: false,
      }),
      Animated.timing(repsBarAnim, {
        toValue: totalReps > 0 ? 1 : 0,
        duration: 1200,
        useNativeDriver: false,
      }),
      Animated.timing(roundsBarAnim, {
        toValue: completionFraction,
        duration: 1400,
        useNativeDriver: false,
      }),
    ]).start();
  }, [targetOffset, totalReps, completionFraction]);

  return (
    <GlassCard style={styles.summaryCard}>
      {/* Top row: duration | ring | calories */}
      <View style={styles.summaryTopRow}>
        {/* Duration */}
        <View style={styles.summaryFlankStat}>
          <Text style={styles.summaryFlankValue}>
            {durationMins}:{String(durationSecs).padStart(2, '0')}
          </Text>
          <Text style={styles.summaryFlankLabel}>DURATION</Text>
        </View>

        {/* Circular ring */}
        <View style={styles.ringContainer}>
          <Svg width={RING_SIZE} height={RING_SIZE}>
            {/* Track */}
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke={Colors.glass.whiteFill}
              strokeWidth={RING_STROKE}
              fill="none"
              strokeLinecap="round"
            />
            {/* Progress arc */}
            <AnimatedCircle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke={Colors.glass.whiteStrong}
              strokeWidth={RING_STROKE}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
              strokeDashoffset={ringAnim as unknown as number}
              transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            />
          </Svg>
          {/* Centre label */}
          <View style={styles.ringCentre} pointerEvents="none">
            <Text style={styles.ringFraction}>{rounds}/{totalRounds}</Text>
            <Text style={styles.ringLabel}>ROUNDS</Text>
          </View>
        </View>

        {/* Calories */}
        <View style={styles.summaryFlankStat}>
          <Text style={styles.summaryFlankValue}>{calDisplay}</Text>
          <Text style={styles.summaryFlankLabel}>KCAL</Text>
        </View>
      </View>

      {/* Divider */}
      <View style={styles.summaryDivider} />

      {/* Progress bars */}
      <View style={styles.barsSection}>
        {/* REPS bar */}
        <View style={styles.barRow}>
          <View style={styles.barLabelRow}>
            <Text style={styles.barLabel}>REPS</Text>
            <Text style={styles.barValue}>{repsDisplay}{totalReps > 0 ? `/${totalReps}` : ''}</Text>
          </View>
          <View style={styles.barTrack}>
            <Animated.View
              style={[
                styles.barFill,
                {
                  width: repsBarAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        </View>

        {/* ROUNDS bar */}
        <View style={styles.barRow}>
          <View style={styles.barLabelRow}>
            <Text style={styles.barLabel}>ROUNDS</Text>
            <Text style={styles.barValue}>{rounds}/{totalRounds}</Text>
          </View>
          <View style={styles.barTrack}>
            <Animated.View
              style={[
                styles.barFill,
                {
                  width: roundsBarAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        </View>
      </View>
    </GlassCard>
  );
}

export default function VictoryScreen() {
  const insets = useSafeAreaInsets();
  const { submitFeedback } = useUser();
  const { workout, lastCompleted } = useWorkout();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [donePressed, setDonePressed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  // Source of truth: the snapshot the workout screen captured at finish time.
  // history[length-1] is unreliable here — the recent-sessions cache may not
  // have refetched yet, and on multi-session days it points at the wrong row.
  const totalReps = lastCompleted?.totalReps ?? 0;
  const duration = lastCompleted?.durationSeconds ?? 0;
  const rounds = lastCompleted?.totalRounds ?? 0;
  const totalRounds = lastCompleted?.plannedRounds ?? workout?.rounds.length ?? 8;
  const completedAll = lastCompleted?.completed ?? false;
  const calories = Math.round(duration * 0.13);

  // Fire the AI debrief immediately on mount so the server-side coach copy is
  // ready by the time the user finishes reading the summary.
  const debrief = useGetCoachDebrief();
  const debriefMutate = debrief.mutate;
  const lastSessionId = lastCompleted?.sessionId;
  useEffect(() => {
    if (lastSessionId) {
      debriefMutate({ data: { sessionId: lastSessionId } });
    }
  }, [lastSessionId, debriefMutate]);
  const debriefText = debrief.data?.text ?? null;

  const repsDisplay = useCountUp(totalReps, 1400);
  const calDisplay = useCountUp(calories, 1600);
  const durationMins = Math.floor(duration / 60);
  const durationSecs = duration % 60;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleFeedback = async (f: Feedback) => {
    setFeedback(f);
    if (lastCompleted?.sessionId) {
      await submitFeedback(lastCompleted.sessionId, f);
    }
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={styles.root}>
      <Image
        source={require('@/assets/images/hero-victory.jpg')}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        contentPosition="center"
      />
      <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFillObject} />
      <View style={styles.darkOverlay} />

      <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

          {/* Header */}
          <View style={styles.hero}>
            <View style={styles.heroAccent} />
            <View style={styles.heroText}>
              <Text style={styles.heroEyebrow}>ARENA COMPLETE</Text>
              <Text
                style={styles.heroTitle}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {completedAll ? 'UNSTOPPABLE' : 'WELL FOUGHT'}
              </Text>
              {completedAll && (
                <Text style={styles.heroSub}>{rounds} rounds. Gladiator output.</Text>
              )}
              {debriefText && (
                <Text style={[styles.heroSub, { marginTop: 8 }]} numberOfLines={4}>
                  {debriefText}
                </Text>
              )}
            </View>
          </View>

          {/* Unified summary card */}
          <SummaryCard
            durationMins={durationMins}
            durationSecs={durationSecs}
            calDisplay={calDisplay}
            repsDisplay={repsDisplay}
            totalReps={totalReps}
            rounds={rounds}
            totalRounds={totalRounds}
          />

          {/* Feedback */}
          <View style={styles.feedbackSection}>
            <Text style={styles.feedbackTitle}>HOW DID YOU FEEL?</Text>
            <View style={styles.feedbackRow}>
              {FEEDBACK_OPTIONS.map(f => {
                const isSelected = feedback === f.value;
                return (
                  <Pressable
                    key={f.value}
                    onPress={() => handleFeedback(f.value)}
                    style={({ pressed }) => [
                      styles.feedbackBtnOuter,
                      isSelected && styles.feedbackBtnSelectedOuter,
                      pressed && { opacity: 0.70 },
                    ]}
                  >
                    <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFillObject} />
                    <View style={[
                      styles.feedbackBtnFill,
                      isSelected && styles.feedbackBtnFillSelected,
                    ]} />
                    <Text
                      style={[
                        styles.feedbackLabel,
                        isSelected && styles.feedbackLabelSelected,
                      ]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.85}
                    >
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Frosted glass DONE button */}
          <Pressable
            onPress={() => router.replace('/home')}
            onPressIn={() => setDonePressed(true)}
            onPressOut={() => setDonePressed(false)}
            style={({ pressed }) => [styles.doneBtn, { transform: [{ scale: pressed ? 0.975 : 1 }] }]}
          >
            <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFillObject} />
            <View style={[styles.doneBtnFill, donePressed && styles.doneBtnFillPressed]} />
            <Text style={styles.doneBtnText}>DONE</Text>
          </Pressable>

        </Animated.View>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },

  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.overlayLight,
  },

  container: {
    flex: 1,
    paddingHorizontal: H_PAD,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 22,
  },

  /* Hero */
  hero: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 16,
  },
  heroAccent: {
    width: 3,
    borderRadius: 1,
    backgroundColor: Colors.crimson,
  },
  heroText: {
    flex: 1,
    gap: 4,
  },
  heroEyebrow: {
    ...Typography.label,
    color: Colors.stoneGrey,
  },
  heroTitle: {
    ...Typography.heroTitle,
    color: Colors.white,
    textTransform: 'uppercase',
  },
  heroSub: {
    ...Typography.bodySmall,
    color: Colors.stoneGrey,
    marginTop: 2,
  },

  /* Glass card shared base */
  glassCardOuter: {
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    overflow: 'hidden',
    position: 'relative',
  },
  glassCardFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.whiteFill,
  },
  glassCardTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.glass.whiteHighlight,
  },
  glassCardChildren: {
    padding: 0,
  },

  /* Summary card */
  summaryCard: {
    paddingVertical: 20,
    paddingHorizontal: 20,
  },

  /* Top row */
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryFlankStat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryFlankValue: {
    ...Typography.statMedium,
    color: Colors.white,
  },
  summaryFlankLabel: {
    ...Typography.label,
    color: Colors.stoneGrey,
  },

  /* Ring */
  ringContainer: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCentre: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  ringFraction: {
    ...Typography.statMedium,
    color: Colors.white,
  },
  ringLabel: {
    ...Typography.labelTracked,
    color: Colors.stoneGrey,
  },

  /* Divider */
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.glass.whiteBorder,
    marginTop: 18,
    marginBottom: 16,
    marginHorizontal: -20,
  },

  /* Progress bars */
  barsSection: {
    gap: 12,
  },
  barRow: {
    gap: 6,
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barLabel: {
    ...Typography.label,
    color: Colors.stoneGrey,
  },
  barValue: {
    ...Typography.labelTracked,
    color: Colors.glass.whiteDim,
  },
  barTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.glass.whiteFill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.glass.whiteStrong,
  },

  /* Feedback */
  feedbackSection: {
    gap: 12,
  },
  feedbackTitle: {
    ...Typography.label,
    color: Colors.stoneGrey,
  },
  feedbackRow: {
    flexDirection: 'row',
    gap: 8,
  },
  feedbackBtnOuter: {
    flex: 1,
    height: 48,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  feedbackBtnSelectedOuter: {
    borderColor: Colors.crimson,
  },
  feedbackBtnFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.whiteFill,
  },
  feedbackBtnFillSelected: {
    backgroundColor: Colors.glass.crimsonStrong,
  },
  feedbackBtnHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.glass.whiteHighlight,
  },
  feedbackBtnHighlightSelected: {
    backgroundColor: Colors.crimson,
    opacity: 0.8,
  },
  feedbackLabel: {
    ...Typography.feedbackLabel,
    color: Colors.stoneGrey,
  },
  feedbackLabelSelected: {
    color: Colors.crimson,
  },

  /* Frosted DONE button */
  doneBtn: {
    height: BTN_H,
    borderRadius: BTN_RADIUS_PILL,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glass.whiteStrong,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  doneBtnFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.whiteMid,
    borderRadius: BTN_RADIUS_PILL,
  },
  doneBtnFillPressed: {
    backgroundColor: Colors.glass.whitePressHover,
  },
  doneBtnHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.glass.whiteFull,
    borderTopLeftRadius: BTN_RADIUS_PILL,
    borderTopRightRadius: BTN_RADIUS_PILL,
  },
  doneBtnText: {
    ...Typography.buttonLabel,
    color: Colors.white,
    textTransform: 'uppercase',
  },
});
