import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';
import { LinearGradient } from 'expo-linear-gradient';

type Feedback = 'too_hard' | 'just_right' | 'too_easy';

const FEEDBACK_OPTIONS: { value: Feedback; icon: string; label: string }[] = [
  { value: 'too_hard', icon: '💀', label: 'TOO HARD' },
  { value: 'just_right', icon: '⚡', label: 'JUST RIGHT' },
  { value: 'too_easy', icon: '🔥', label: 'TOO EASY' },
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
  const badgeAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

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
    Animated.sequence([
      Animated.timing(badgeAnim, { toValue: 1, duration: 600, useNativeDriver: false }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnim, { toValue: 1, duration: 1500, useNativeDriver: false }),
          Animated.timing(shimmerAnim, { toValue: 0, duration: 1500, useNativeDriver: false }),
        ])
      ),
    ]).start();
  }, []);

  const handleFeedback = async (f: Feedback) => {
    setFeedback(f);
    await updateLastFeedback(f);
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const shimmerColor = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.arenaGold, Colors.championGold],
  });

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <View style={styles.hero}>
        <Animated.View
          style={[styles.badge, {
            opacity: badgeAnim,
            transform: [{ scale: badgeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
          }]}
        >
          <LinearGradient colors={['#ffc003', '#ffc003']} style={styles.badgeInner}>
            <Text style={styles.badgeIcon}>⚔</Text>
          </LinearGradient>
        </Animated.View>
        <Text style={styles.championLabel}>CHAMPION MOMENT</Text>
        <Animated.Text style={[styles.achievementTitle, { color: shimmerColor }]}>
          UNSTOPPABLE
        </Animated.Text>
        {last?.completed && (
          <Text style={styles.subText}>
            {rounds} rounds delivered. Gladiator output.
          </Text>
        )}
      </View>

      <View style={styles.statsGrid}>
        <StatCard label="DURATION" value={`${durationMins}:${String(durationSecs).padStart(2, '0')}`} />
        <StatCard label="TOTAL REPS" value={String(repsDisplay)} />
        <StatCard label="EST. CALORIES" value={String(calDisplay)} />
        <StatCard label="ROUNDS" value={`${rounds}/${workout?.rounds.length ?? 8}`} />
      </View>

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
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.feedbackIcon}>{f.icon}</Text>
              <Text style={[styles.feedbackLabel, feedback === f.value && styles.feedbackLabelSelected]}>
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => router.replace('/home')}
        style={({ pressed }) => [styles.doneBtn, pressed && { opacity: 0.7 }]}
      >
        <Text style={styles.doneBtnText}>DONE</Text>
      </Pressable>
    </View>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    padding: 24,
    gap: 28,
  },
  hero: {
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    marginBottom: 4,
  },
  badgeInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIcon: {
    fontSize: 36,
  },
  championLabel: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 11,
    letterSpacing: 3.5,
    color: Colors.stoneGrey,
    textTransform: 'uppercase',
  },
  achievementTitle: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 40,
    letterSpacing: 3.5,
    color: Colors.arenaGold,
  },
  subText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.iron,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.arenaGold + '44',
    gap: 4,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 28,
    color: Colors.white,
    letterSpacing: 1,
  },
  statLabel: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 10,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  feedbackSection: {
    gap: 14,
  },
  feedbackTitle: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 12,
    letterSpacing: 2.5,
    color: Colors.stoneGrey,
    textAlign: 'center',
  },
  feedbackRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  feedbackBtn: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.iron,
    gap: 4,
  },
  feedbackSelected: {
    borderColor: Colors.arenaGold,
    backgroundColor: Colors.arenaGold + '18',
  },
  feedbackIcon: {
    fontSize: 22,
  },
  feedbackLabel: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 9,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
  },
  feedbackLabelSelected: {
    color: Colors.arenaGold,
  },
  doneBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  doneBtnText: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 14,
    letterSpacing: 3.5,
    color: Colors.stoneGrey,
    textTransform: 'uppercase',
  },
});
