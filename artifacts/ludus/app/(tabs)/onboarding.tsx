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
import { Colors } from '@/constants/colors';
import { EquipmentType, GoalType, LevelType } from '@/constants/exercises';
import { useUser } from '@/context/UserContext';

type Step = 'level' | 'goal' | 'equipment' | 'summary';

const LEVELS: { value: LevelType; label: string; sub: string }[] = [
  { value: 'beginner', label: 'Beginner', sub: 'New to functional training' },
  { value: 'intermediate', label: 'Intermediate', sub: 'Comfortable with the basics' },
  { value: 'advanced', label: 'Advanced', sub: 'Ready to push limits' },
];

const GOALS: { value: GoalType; label: string; sub: string }[] = [
  { value: 'cardio', label: 'Cardio', sub: 'Engine — build your aerobic power' },
  { value: 'strength', label: 'Strength', sub: 'Power — forge muscle & force' },
  { value: 'hybrid', label: 'Hybrid', sub: 'All-Round — balanced output' },
];

const EQUIPMENT: { value: EquipmentType; label: string }[] = [
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'bands', label: 'Resistance Bands' },
  { value: 'pullupbar', label: 'Pull-up Bar' },
  { value: 'box', label: 'Box / Step' },
  { value: 'jumprope', label: 'Jump Rope' },
];

const COACH_QUESTIONS: Record<Step, string> = {
  level: 'What is your training level?',
  goal: 'What is your primary goal?',
  equipment: 'What equipment do you have access to?',
  summary: "Your protocol is ready.",
};

const STEPS: Step[] = ['level', 'goal', 'equipment', 'summary'];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useUser();
  const [step, setStep] = useState<Step>('level');
  const [isTyping, setIsTyping] = useState(true);
  const [level, setLevel] = useState<LevelType | null>(null);
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [equipment, setEquipment] = useState<EquipmentType[]>(['bodyweight']);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const stepIndex = STEPS.indexOf(step);
  const progress = (stepIndex) / (STEPS.length - 1);

  useEffect(() => {
    setIsTyping(true);
    fadeAnim.setValue(0);
    Animated.sequence([
      Animated.delay(400),
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: false }),
    ]).start(() => {
      setTimeout(() => setIsTyping(false), 600);
    });
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [step]);

  const advanceStep = () => {
    const next = STEPS[stepIndex + 1];
    if (next) setStep(next);
  };

  const handleLevelSelect = (v: LevelType) => {
    setLevel(v);
    setTimeout(advanceStep, 300);
  };

  const handleGoalSelect = (v: GoalType) => {
    setGoal(v);
    setTimeout(advanceStep, 300);
  };

  const toggleEquipment = (v: EquipmentType) => {
    if (v === 'bodyweight') return;
    setEquipment(prev => prev.includes(v) ? prev.filter(e => e !== v) : [...prev, v]);
  };

  const handleStart = async () => {
    await saveProfile({
      level: level!,
      goal: goal!,
      equipment,
      onboardingComplete: true,
    });
    router.replace('/home');
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.progressTrack}>
        <Animated.View
          style={[styles.progressFill, {
            width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          }]}
        />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 32 }]}>
        <Animated.View style={[styles.chatArea, { opacity: fadeAnim }]}>
          <View style={styles.coachRow}>
            <View style={styles.avatar}><Text style={styles.avatarText}>L</Text></View>
            <View style={styles.bubble}>
              {isTyping ? (
                <View style={styles.typingRow}>
                  {[0, 1, 2].map(i => <TypingDot key={i} delay={i * 150} />)}
                </View>
              ) : (
                <Text style={styles.coachText}>{COACH_QUESTIONS[step]}</Text>
              )}
            </View>
          </View>
        </Animated.View>

        {!isTyping && (
          <Animated.View style={{ opacity: fadeAnim }}>
            {step === 'level' && (
              <View style={styles.options}>
                {LEVELS.map(l => (
                  <Pressable
                    key={l.value}
                    onPress={() => handleLevelSelect(l.value)}
                    style={({ pressed }) => [
                      styles.optionCard,
                      level === l.value && styles.optionSelected,
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Text style={styles.optionLabel}>{l.label}</Text>
                    <Text style={styles.optionSub}>{l.sub}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {step === 'goal' && (
              <View style={styles.options}>
                {GOALS.map(g => (
                  <Pressable
                    key={g.value}
                    onPress={() => handleGoalSelect(g.value)}
                    style={({ pressed }) => [
                      styles.optionCard,
                      goal === g.value && styles.optionSelected,
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Text style={styles.optionLabel}>{g.label}</Text>
                    <Text style={styles.optionSub}>{g.sub}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {step === 'equipment' && (
              <View>
                <View style={styles.equipGrid}>
                  {EQUIPMENT.map(e => {
                    const selected = equipment.includes(e.value);
                    return (
                      <Pressable
                        key={e.value}
                        onPress={() => toggleEquipment(e.value)}
                        style={({ pressed }) => [
                          styles.equipCard,
                          selected && styles.equipSelected,
                          e.value === 'bodyweight' && styles.equipLocked,
                          pressed && { opacity: 0.75 },
                        ]}
                      >
                        <Text style={[styles.equipLabel, selected && styles.equipLabelSelected]}>
                          {e.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Pressable
                  onPress={advanceStep}
                  style={({ pressed }) => [styles.continueBtn, pressed && { opacity: 0.8 }]}
                >
                  <Text style={styles.continueBtnText}>CONFIRM EQUIPMENT</Text>
                </Pressable>
              </View>
            )}

            {step === 'summary' && (
              <View style={styles.summary}>
                <Text style={styles.summaryTitle}>YOUR PROTOCOL IS READY</Text>
                <View style={styles.tags}>
                  {[level, goal, ...equipment].filter(Boolean).map(tag => (
                    <View key={tag} style={styles.tag}>
                      <Text style={styles.tagText}>{tag?.toUpperCase()}</Text>
                    </View>
                  ))}
                </View>
                <Pressable
                  onPress={handleStart}
                  style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.startBtnText}>ENTER THE ARENA</Text>
                </Pressable>
              </View>
            )}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

function TypingDot({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: false }),
        Animated.timing(anim, { toValue: 0.4, duration: 300, useNativeDriver: false }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={[styles.dot, { opacity: anim }]} />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  progressTrack: {
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 0,
  },
  progressFill: {
    height: 2,
    backgroundColor: Colors.arenaGold,
  },
  scroll: {
    padding: 24,
    gap: 24,
  },
  chatArea: {
    gap: 16,
  },
  coachRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.arenaGold,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 18,
    color: Colors.arenaBlack,
  },
  bubble: {
    backgroundColor: Colors.iron,
    borderRadius: 12,
    borderTopLeftRadius: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  typingRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingVertical: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.arenaGold,
  },
  coachText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: Colors.white,
    lineHeight: 22,
  },
  options: {
    gap: 10,
  },
  optionCard: {
    backgroundColor: Colors.iron,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionSelected: {
    borderColor: Colors.arenaGold,
    backgroundColor: Colors.arenaGold + '15',
  },
  optionLabel: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    color: Colors.white,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  optionSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    marginTop: 2,
  },
  equipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  equipCard: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.iron,
  },
  equipSelected: {
    borderColor: Colors.arenaGold,
    backgroundColor: Colors.arenaGold + '20',
  },
  equipLocked: {
    borderColor: Colors.arenaGold,
    backgroundColor: Colors.arenaGold + '20',
  },
  equipLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.stoneGrey,
  },
  equipLabelSelected: {
    color: Colors.championGold,
  },
  continueBtn: {
    backgroundColor: Colors.arenaGold,
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: 'center',
  },
  continueBtnText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 14,
    letterSpacing: 3,
    color: Colors.arenaBlack,
  },
  summary: {
    alignItems: 'center',
    gap: 24,
    paddingTop: 16,
  },
  summaryTitle: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 24,
    color: Colors.championGold,
    letterSpacing: 3,
    textAlign: 'center',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  tag: {
    backgroundColor: Colors.arenaGold + '20',
    borderWidth: 1,
    borderColor: Colors.arenaGold,
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  tagText: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 12,
    letterSpacing: 2,
    color: Colors.arenaGold,
  },
  startBtn: {
    backgroundColor: Colors.arenaGold,
    borderRadius: 6,
    paddingVertical: 16,
    paddingHorizontal: 48,
    marginTop: 8,
  },
  startBtnText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    letterSpacing: 4,
    color: Colors.arenaBlack,
  },
});
