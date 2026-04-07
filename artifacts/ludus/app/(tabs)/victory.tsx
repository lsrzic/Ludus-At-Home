import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';

type Feedback = 'too_hard' | 'just_right' | 'too_easy';

const FEEDBACK_OPTIONS: { value: Feedback; label: string; short: string }[] = [
  { value: 'too_hard',   label: 'TOO HARD',   short: 'Hard'  },
  { value: 'just_right', label: 'JUST RIGHT', short: 'Right' },
  { value: 'too_easy',   label: 'TOO EASY',   short: 'Easy'  },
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
  const slideAnim = useRef(new Animated.Value(16)).current;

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
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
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

      <Animated.View style={[styles.hero, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        {/* Left accent bar — architectural marker */}
        <View style={styles.heroAccent} />
        <View style={styles.heroText}>
          <Text style={styles.heroEyebrow}>SESSION COMPLETE</Text>
          <Text style={styles.heroTitle}>
            {last?.completed ? 'UNSTOPPABLE' : 'WELL FOUGHT'}
          </Text>
          {last?.completed && (
            <Text style={styles.heroSub}>{rounds} rounds. Gladiator output.</Text>
          )}
        </View>
      </Animated.View>

      {/* Duration — dominant primary stat, full width */}
      <View style={styles.primaryStat}>
        <Text style={styles.primaryStatValue}>
          {durationMins}:{String(durationSecs).padStart(2, '0')}
        </Text>
        <Text style={styles.primaryStatLabel}>DURATION</Text>
      </View>

      {/* Secondary stats — tight row, no card containers */}
      <View style={styles.secondaryStats}>
        <View style={styles.secondaryStat}>
          <Text style={styles.secondaryValue}>{String(repsDisplay)}</Text>
          <Text style={styles.secondaryLabel}>REPS</Text>
        </View>
        <View style={styles.secondaryDivider} />
        <View style={styles.secondaryStat}>
          <Text style={styles.secondaryValue}>{String(calDisplay)}</Text>
          <Text style={styles.secondaryLabel}>KCAL</Text>
        </View>
        <View style={styles.secondaryDivider} />
        <View style={styles.secondaryStat}>
          <Text style={styles.secondaryValue}>{rounds}/{workout?.rounds.length ?? 8}</Text>
          <Text style={styles.secondaryLabel}>ROUNDS</Text>
        </View>
      </View>

      {/* Feedback — text-only, left-border selection indicator */}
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

      {/* Done — minimal text link, no button container */}
      <Pressable
        onPress={() => router.replace('/home')}
        style={({ pressed }) => [styles.doneBtn, pressed && { opacity: 0.5 }]}
      >
        <Text style={styles.doneBtnText}>DONE</Text>
        <View style={styles.doneBtnUnderline} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    paddingHorizontal: 24,
    gap: 28,
    justifyContent: 'center',
  },

  /* Hero */
  hero: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 16,
  },
  heroAccent: {
    width: 3,
    backgroundColor: Colors.arenaGold,
    borderRadius: 1,
  },
  heroText: {
    flex: 1,
    gap: 4,
  },
  heroEyebrow: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 10,
    color: Colors.stoneGrey,
    letterSpacing: 2.5,
  },
  heroTitle: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 48,
    color: Colors.white,
    letterSpacing: 1,
    lineHeight: 50,
    textTransform: 'uppercase',
  },
  heroSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.stoneGrey,
    marginTop: 2,
  },

  /* Primary stat — duration */
  primaryStat: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 20,
    gap: 4,
  },
  primaryStatValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 64,
    color: Colors.white,
    letterSpacing: -2,
    lineHeight: 64,
  },
  primaryStatLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 2.5,
  },

  /* Secondary stats */
  secondaryStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  secondaryStat: {
    flex: 1,
    gap: 4,
  },
  secondaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  secondaryValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 30,
    color: Colors.white,
    lineHeight: 30,
  },
  secondaryLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    color: Colors.stoneGrey,
    letterSpacing: 2,
  },

  /* Feedback */
  feedbackSection: {
    gap: 14,
  },
  feedbackTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    letterSpacing: 2.5,
    color: Colors.stoneGrey,
  },
  feedbackRow: {
    flexDirection: 'row',
    gap: 8,
  },
  feedbackBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 2,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  feedbackSelected: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.arenaGold,
    borderColor: Colors.border,
  },
  feedbackLabel: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  feedbackLabelSelected: {
    color: Colors.white,
  },

  /* Done */
  doneBtn: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: 4,
  },
  doneBtnText: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 13,
    letterSpacing: 3.5,
    color: Colors.stoneGrey,
    textTransform: 'uppercase',
  },
  doneBtnUnderline: {
    height: 1,
    backgroundColor: Colors.border,
    alignSelf: 'stretch',
  },
});
