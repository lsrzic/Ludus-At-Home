import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CategoryColor, Colors } from '@/constants/colors';
import GoldButton from '@/components/GoldButton';
import { useUser } from '@/context/UserContext';
import { useWorkout } from '@/context/WorkoutContext';
import { generateWorkout } from '@/utils/workoutAlgorithm';

export default function GenerateScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const { setWorkout, workout } = useWorkout();
  const [phase, setPhase] = useState<'loading' | 'reveal'>('loading');
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const revealAnim = useRef(new Animated.Value(0)).current;

  const forge = () => {
    if (!profile) return;
    const w = generateWorkout(profile.level, profile.goal, profile.equipment);
    setWorkout(w);
    setTimeout(() => {
      setPhase('reveal');
      Animated.timing(revealAnim, { toValue: 1, duration: 500, useNativeDriver: false }).start();
    }, 2200);
  };

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 2000, useNativeDriver: false })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 600, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: false }),
      ])
    ).start();
    forge();
  }, []);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <Pressable onPress={() => router.back()} style={[styles.backBtn, { top: topPad + 8 }]}>
        <Feather name="x" size={24} color={Colors.stoneGrey} />
      </Pressable>

      {phase === 'loading' && (
        <View style={styles.loadingContainer}>
          <Animated.View style={[styles.spinRing, { transform: [{ rotate: spin }] }]} />
          <Animated.Text style={[styles.forgingText, { transform: [{ scale: pulseAnim }] }]}>
            FORGING YOUR WORKOUT
          </Animated.Text>
          <Text style={styles.forgingSub}>
            Calibrating for {profile?.level} • {profile?.goal}
          </Text>
        </View>
      )}

      {phase === 'reveal' && workout && (
        <Animated.View style={[styles.reveal, { opacity: revealAnim }]}>
          <ScrollView
            contentContainerStyle={styles.revealScroll}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.workoutName}>{workout.name.toUpperCase()}</Text>
            <Text style={styles.workoutMeta}>
              {workout.rounds.length} Rounds • {Math.floor(workout.workSeconds / 60)} Min Each •{' '}
              {Math.round((workout.rounds.length * (workout.workSeconds + workout.restSeconds)) / 60)} Min Total
            </Text>

            <Text style={styles.sectionHeader}>ROUND 1 PREVIEW</Text>
            <View style={styles.exerciseList}>
              {workout.rounds[0].exercises.map((ex, i) => (
                <View key={ex.id} style={styles.exerciseRow}>
                  <Text style={styles.exerciseNum}>{String(i + 1).padStart(2, '0')}</Text>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{ex.name.toUpperCase()}</Text>
                    <Text style={styles.exerciseReps}>
                      {profile?.level === 'beginner'
                        ? ex.reps.beginner
                        : profile?.level === 'advanced'
                        ? ex.reps.advanced
                        : ex.reps.intermediate}
                    </Text>
                  </View>
                  <View style={[styles.categoryTag, { backgroundColor: CategoryColor[ex.category] + '22' }]}>
                    <Text style={[styles.categoryText, { color: CategoryColor[ex.category] }]}>
                      {ex.category.toUpperCase()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              <GoldButton
                label="LET'S GO"
                onPress={() => router.push('/workout')}
                style={styles.goBtn}
              />
              <GoldButton
                label="SHUFFLE"
                variant="ghost"
                onPress={() => {
                  setPhase('loading');
                  revealAnim.setValue(0);
                  forge();
                }}
                style={styles.shuffleBtn}
              />
            </View>
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  backBtn: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  spinRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: Colors.arenaGold,
    borderTopColor: 'transparent',
  },
  forgingText: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 22,
    color: Colors.arenaGold,
    letterSpacing: 2.5,
    textAlign: 'center',
  },
  forgingSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    textAlign: 'center',
  },
  reveal: {
    flex: 1,
  },
  revealScroll: {
    padding: 24,
    gap: 20,
    paddingTop: 56,
  },
  workoutName: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 36,
    color: Colors.white,
    letterSpacing: 2.5,
  },
  workoutMeta: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    letterSpacing: 0.5,
  },
  sectionHeader: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 11,
    letterSpacing: 2.5,
    color: Colors.arenaGold,
    marginTop: 4,
  },
  exerciseList: {
    gap: 10,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.iron,
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exerciseNum: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 24,
    color: Colors.arenaGold + '55',
    width: 32,
  },
  exerciseInfo: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 15,
    color: Colors.white,
    letterSpacing: 0.8,
  },
  exerciseReps: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.arenaGold,
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 10,
    letterSpacing: 1,
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  goBtn: {
    width: '100%',
  },
  shuffleBtn: {
    width: '100%',
  },
});
