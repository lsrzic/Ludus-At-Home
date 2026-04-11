import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontFamily, Typography } from '@/constants/typography';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';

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

export default function VictoryScreen() {
  const insets = useSafeAreaInsets();
  const { history, updateLastFeedback } = useUser();
  const { workout } = useWorkout();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  const last = history[history.length - 1];
  const totalReps = last?.totalReps ?? 0;
  const duration = last?.durationSeconds ?? 0;
  const rounds = last?.totalRounds ?? 0;
  const calories = Math.round(duration * 0.13);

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
    await updateLastFeedback(f);
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPad + 16, paddingBottom: botPad + 16 }]}>

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

        {/* Header */}
        <View style={styles.hero}>
          <View style={styles.heroAccent} />
          <View style={styles.heroText}>
            <Text style={styles.heroEyebrow}>ARENA COMPLETE</Text>
            <Text style={styles.heroTitle}>
              {last?.completed ? 'UNSTOPPABLE' : 'WELL FOUGHT'}
            </Text>
            {last?.completed && (
              <Text style={styles.heroSub}>{rounds} rounds. Gladiator output.</Text>
            )}
          </View>
        </View>

        {/* Duration — primary flat card */}
        <View style={styles.primaryStatCard}>
          <View style={styles.primaryStatTopBorder} />
          <Text style={styles.primaryStatValue}>
            {durationMins}:{String(durationSecs).padStart(2, '0')}
          </Text>
          <Text style={styles.primaryStatLabel}>DURATION</Text>
        </View>

        {/* Secondary stats — flat cards in a row */}
        <View style={styles.secondaryStats}>
          {[
            { value: String(repsDisplay), label: 'REPS' },
            { value: String(calDisplay), label: 'KCAL' },
            { value: `${rounds}/${workout?.rounds.length ?? 8}`, label: 'ROUNDS' },
          ].map((stat, idx) => (
            <View key={idx} style={styles.secondaryCard}>
              <View style={styles.secondaryCardTopBorder} />
              <Text style={styles.secondaryValue}>{stat.value}</Text>
              <Text style={styles.secondaryLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Feedback */}
        <View style={styles.feedbackSection}>
          <Text style={styles.feedbackTitle}>HOW DID YOU FEEL?</Text>
          <View style={styles.feedbackRow}>
            {FEEDBACK_OPTIONS.map(f => (
              <Pressable
                key={f.value}
                onPress={() => handleFeedback(f.value)}
                style={({ pressed }) => [
                  styles.feedbackBtn,
                  feedback === f.value && styles.feedbackSelected,
                  pressed && { opacity: 0.65 },
                ]}
              >
                <Text style={[
                  styles.feedbackLabel,
                  feedback === f.value && styles.feedbackLabelSelected,
                ]}>
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Done — solid crimson button */}
        <Pressable
          onPress={() => router.replace('/home')}
          style={({ pressed }) => [styles.doneBtn, { transform: [{ scale: pressed ? 0.975 : 1 }] }]}
        >
          <View style={styles.doneBtnBody}>
            <Text style={styles.doneBtnText}>DONE</Text>
          </View>
        </Pressable>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    paddingHorizontal: 24,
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

  /* Primary stat card */
  primaryStatCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  primaryStatTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.crimson,
  },
  primaryStatValue: {
    ...Typography.heroNumber,
    color: Colors.white,
    letterSpacing: -2,
  },
  primaryStatLabel: {
    ...Typography.label,
    color: Colors.stoneGrey,
  },

  /* Secondary stats */
  secondaryStats: {
    flexDirection: 'row',
    gap: 6,
  },
  secondaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  secondaryCardTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.crimson,
    opacity: 0.6,
  },
  secondaryValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 28,
    color: Colors.white,
    lineHeight: 30,
  },
  secondaryLabel: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 2,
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
  feedbackBtn: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  feedbackSelected: {
    borderColor: Colors.crimson,
    borderWidth: 1,
  },
  feedbackLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  feedbackLabelSelected: {
    color: Colors.crimson,
  },

  /* Done button — white pill */
  doneBtn: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  doneBtnBody: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 999,
  },
  doneBtnText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },
});
