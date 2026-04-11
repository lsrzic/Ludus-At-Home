import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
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

function GlassCard({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  return (
    <View style={[styles.glassCardOuter, style]}>
      <BlurView intensity={24} tint="dark" style={StyleSheet.absoluteFillObject} />
      <View style={styles.glassCardFill} />
      <View style={styles.glassCardTopHighlight} />
      <View style={styles.glassCardChildren}>{children}</View>
    </View>
  );
}

export default function VictoryScreen() {
  const insets = useSafeAreaInsets();
  const { history, updateLastFeedback } = useUser();
  const { workout } = useWorkout();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [donePressed, setDonePressed] = useState(false);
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
    <View style={styles.root}>
      {/* Full-bleed background image */}
      <Image
        source={require('@/assets/images/hero-workout.jpg')}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        contentPosition="center"
      />

      {/* Backdrop blur over background image */}
      <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFillObject} />

      {/* Dark overlay for text legibility */}
      <View style={styles.darkOverlay} />

      {/* Content */}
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

          {/* Duration — glass primary card */}
          <GlassCard style={styles.primaryStatCard}>
            <Text style={styles.primaryStatValue}>
              {durationMins}:{String(durationSecs).padStart(2, '0')}
            </Text>
            <Text style={styles.primaryStatLabel}>DURATION</Text>
          </GlassCard>

          {/* Secondary stats — glass cards in a row */}
          <View style={styles.secondaryStats}>
            {[
              { value: String(repsDisplay), label: 'REPS' },
              { value: String(calDisplay), label: 'KCAL' },
              { value: `${rounds}/${workout?.rounds.length ?? 8}`, label: 'ROUNDS' },
            ].map((stat, idx) => (
              <GlassCard key={idx} style={styles.secondaryCard}>
                <Text style={styles.secondaryValue}>{stat.value}</Text>
                <Text style={styles.secondaryLabel}>{stat.label}</Text>
              </GlassCard>
            ))}
          </View>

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
                    <View style={[
                      styles.feedbackBtnHighlight,
                      isSelected && styles.feedbackBtnHighlightSelected,
                    ]} />
                    <Text style={[
                      styles.feedbackLabel,
                      isSelected && styles.feedbackLabelSelected,
                    ]}>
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
            <View style={styles.doneBtnHighlight} />
            <Text style={styles.doneBtnText}>DONE</Text>
          </Pressable>

        </Animated.View>
      </View>
    </View>
  );
}

const GLASS_BORDER = 'rgba(255,255,255,0.18)';
const GLASS_FILL = 'rgba(255,255,255,0.08)';
const GLASS_HIGHLIGHT = 'rgba(255,255,255,0.35)';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },

  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },

  container: {
    flex: 1,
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

  /* Glass card shared base */
  glassCardOuter: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    overflow: 'hidden',
    position: 'relative',
  },
  glassCardFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: GLASS_FILL,
  },
  glassCardTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: GLASS_HIGHLIGHT,
  },
  glassCardChildren: {
    padding: 0,
  },

  /* Primary stat card */
  primaryStatCard: {
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  primaryStatValue: {
    ...Typography.heroNumber,
    color: Colors.white,
    letterSpacing: -2,
  },
  primaryStatLabel: {
    ...Typography.label,
    color: Colors.stoneGrey,
    marginTop: 4,
  },

  /* Secondary stats */
  secondaryStats: {
    flexDirection: 'row',
    gap: 6,
  },
  secondaryCard: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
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
    marginTop: 4,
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
    borderRadius: 6,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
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
    backgroundColor: GLASS_FILL,
  },
  feedbackBtnFillSelected: {
    backgroundColor: 'rgba(155,29,32,0.35)',
  },
  feedbackBtnHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: GLASS_HIGHLIGHT,
  },
  feedbackBtnHighlightSelected: {
    backgroundColor: Colors.crimson,
    opacity: 0.8,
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

  /* Frosted DONE button */
  doneBtn: {
    height: 56,
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  doneBtnFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 999,
  },
  doneBtnFillPressed: {
    backgroundColor: 'rgba(255,255,255,0.32)',
  },
  doneBtnHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.50)',
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
  },
  doneBtnText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.white,
    textTransform: 'uppercase',
  },
});
