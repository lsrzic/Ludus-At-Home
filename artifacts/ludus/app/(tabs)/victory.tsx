import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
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
  const glowAnim = useRef(new Animated.Value(0)).current;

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
    ]).start(() => {
      Animated.timing(glowAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    });
  }, []);

  const handleFeedback = async (f: Feedback) => {
    setFeedback(f);
    await updateLastFeedback(f);
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPad + 16, paddingBottom: botPad + 16 }]}>

      {/* Radial gold glow from center */}
      <View style={styles.centralGlow} pointerEvents="none" />
      <View style={styles.centralGlowInner} pointerEvents="none" />

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

        {/* Header */}
        <Animated.View style={[styles.hero, { opacity: glowAnim }]}>
          <View style={styles.heroAccent}>
            <LinearGradient
              colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.heroEyebrow}>ARENA COMPLETE</Text>
            <Text style={styles.heroTitle}>
              {last?.completed ? 'UNSTOPPABLE' : 'WELL FOUGHT'}
            </Text>
            {last?.completed && (
              <Text style={styles.heroSub}>{rounds} rounds. Gladiator output.</Text>
            )}
          </View>
        </Animated.View>

        {/* Duration — primary glass card */}
        <View style={styles.primaryStatCard}>
          <View style={styles.glassShimmer} pointerEvents="none">
            <LinearGradient
              colors={['rgba(255,213,79,0.18)', 'rgba(255,213,79,0.0)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
          </View>
          <LinearGradient
            colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.primaryStatTopBorder}
          />
          <Text style={styles.primaryStatValue}>
            {durationMins}:{String(durationSecs).padStart(2, '0')}
          </Text>
          <Text style={styles.primaryStatLabel}>DURATION</Text>
        </View>

        {/* Secondary stats — glass cards in a row */}
        <View style={styles.secondaryStats}>
          {[
            { value: String(repsDisplay), label: 'REPS' },
            { value: String(calDisplay), label: 'KCAL' },
            { value: `${rounds}/${workout?.rounds.length ?? 8}`, label: 'ROUNDS' },
          ].map((stat, idx) => (
            <View key={idx} style={styles.secondaryCard}>
              <View style={styles.glassShimmerSmall} pointerEvents="none">
                <LinearGradient
                  colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
              <View style={styles.secondaryCardTopBorder} />
              <Text style={styles.secondaryValue}>{stat.value}</Text>
              <Text style={styles.secondaryLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Feedback — premium glass pills */}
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
                {feedback === f.value && (
                  <View style={styles.feedbackActiveGlow}>
                    <LinearGradient
                      colors={['rgba(255,213,79,0.20)', 'rgba(255,213,79,0.0)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                  </View>
                )}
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

        {/* Done — 3D gold button */}
        <Pressable
          onPress={() => router.replace('/home')}
          style={({ pressed }) => [styles.doneBtn, { transform: [{ scale: pressed ? 0.975 : 1 }] }]}
        >
          <View style={styles.doneBtnBottomEdge} />
          <LinearGradient
            colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber, '#9A6300']}
            locations={[0, 0.35, 0.72, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.doneBtnGradient}
          >
            <View style={styles.doneBtnSpecular} pointerEvents="none">
              <LinearGradient
                colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.0)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
            </View>
            <Text style={styles.doneBtnText}>DONE</Text>
          </LinearGradient>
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

  /* Ambient glow */
  centralGlow: {
    position: 'absolute',
    top: '20%',
    left: -80,
    right: -80,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(200,134,10,0.06)',
  },
  centralGlowInner: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    right: '10%',
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,192,3,0.04)',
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
    overflow: 'hidden',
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
    textShadowColor: 'rgba(255,192,3,0.15)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  heroSub: {
    ...Typography.bodySmall,
    color: Colors.stoneGrey,
    marginTop: 2,
  },

  /* Primary stat card */
  primaryStatCard: {
    backgroundColor: 'rgba(10,7,2,0.92)',
    borderWidth: 1,
    borderColor: Colors.glass.borderGlow,
    borderRadius: 6,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  glassShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 40,
  },
  primaryStatTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  primaryStatValue: {
    ...Typography.heroNumber,
    color: Colors.white,
    letterSpacing: -2,
    textShadowColor: 'rgba(255,192,3,0.20)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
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
    backgroundColor: 'rgba(10,7,2,0.88)',
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  glassShimmerSmall: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  secondaryCardTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.arenaGold,
    opacity: 0.5,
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
    borderRadius: 4,
    alignItems: 'center',
    backgroundColor: 'rgba(10,7,2,0.85)',
    overflow: 'hidden',
    position: 'relative',
  },
  feedbackSelected: {
    borderColor: Colors.arenaGold,
    borderWidth: 1,
  },
  feedbackActiveGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  feedbackLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  feedbackLabelSelected: {
    color: Colors.championGold,
    textShadowColor: 'rgba(255,192,3,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },

  /* Done button — 3D gold */
  doneBtn: {
    borderRadius: 5,
    overflow: 'visible',
    position: 'relative',
  },
  doneBtnBottomEdge: {
    position: 'absolute',
    bottom: -3,
    left: 2,
    right: 2,
    height: 8,
    borderRadius: 5,
    backgroundColor: Colors.shadowBronze,
    opacity: 0.7,
  },
  doneBtnGradient: {
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    overflow: 'hidden',
  },
  doneBtnSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 28,
  },
  doneBtnText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },
});
