import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  ConsistencyType,
  NewEquipmentType,
  NewGoalType,
  TrainingDaysType,
  TierType,
  assignTier,
  buildPlanSummary,
  mapConsistencyToLevel,
  mapNewEquipmentToEquipment,
  mapNewGoalToGoal,
  useUser,
} from '@/context/UserContext';

type ChatPhase = 'chat' | 'forge' | 'reveal';
type QuestionStep = 'intro' | 'q1' | 'q2' | 'q3' | 'q4' | 'done';

interface Message {
  id: string;
  role: 'coach' | 'user';
  text: string;
}

const CONSISTENCY_OPTIONS: { value: ConsistencyType; label: string; sub: string }[] = [
  { value: 'scratch', label: 'Starting from scratch', sub: 'I need a steady ramp-up to build the habit' },
  { value: 'some_weeks', label: 'I train some weeks', sub: 'But my routine breaks often and I lose momentum' },
  { value: 'consistent', label: "I'm consistent", sub: 'Ready to push intensity to the next level' },
];

const GOAL_OPTIONS: { value: NewGoalType; label: string; sub: string }[] = [
  { value: 'build_muscle', label: 'Build muscle', sub: 'Get stronger, add size, lift heavier' },
  { value: 'get_leaner', label: 'Get leaner', sub: 'Burn fat, build definition' },
  { value: 'improve_fitness', label: 'Improve fitness', sub: 'Better endurance, move well, stay sharp' },
  { value: 'stay_active', label: 'Stay active', sub: 'Just keep moving — maintenance mode' },
];

const EQUIPMENT_OPTIONS: { value: NewEquipmentType; label: string }[] = [
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'barbell', label: 'Barbell + Plates' },
  { value: 'pullupbar', label: 'Pull-up bar' },
  { value: 'bench', label: 'Bench' },
  { value: 'bodyweight', label: 'Bodyweight only' },
];

const DAYS_OPTIONS: { value: TrainingDaysType; label: string; sub: string }[] = [
  { value: '2', label: '2 days', sub: 'Short and focused' },
  { value: '3', label: '3 days', sub: 'The sweet spot' },
  { value: '4plus', label: '4+ days', sub: "I'm all in" },
];

const CONSISTENCY_RESPONSES: Record<ConsistencyType, string> = {
  scratch: "All good — everyone starts somewhere. We'll build you up.",
  some_weeks: "I get it. Life happens. Let's lock in a rhythm.",
  consistent: "Solid. Time to raise the bar.",
};

const GOAL_RESPONSES: Record<NewGoalType, string> = {
  build_muscle: "Strength it is. We'll prioritise load and progression.",
  get_leaner: "Got it. Intensity up, rest down.",
  improve_fitness: "All-rounder. We'll keep it varied.",
  stay_active: "Understood. Sustainable and consistent.",
};

function getEquipmentResponse(eq: NewEquipmentType[]): string {
  if (eq.length === 1 && eq[0] === 'bodyweight') return "No gear, no problem. You're the equipment.";
  if (eq.includes('barbell')) return "Barbell work opens up a lot. Nice.";
  return "Good setup. We'll put it all to use.";
}

const TIER_DATA: Record<TierType, { name: string; colour: string }> = {
  RECRUIT: { name: 'RECRUIT', colour: '#9B7B4A' },
  WARRIOR: { name: 'WARRIOR', colour: '#C8983C' },
  GLADIATOR: { name: 'GLADIATOR', colour: '#E8C870' },
  CHAMPION: { name: 'CHAMPION', colour: '#FFE066' },
};

const COACH_SIGN_OFFS: Record<TierType, string> = {
  RECRUIT: "We're starting simple and building strong. Every rep counts.",
  WARRIOR: "Solid foundation. Time to lock in and grow.",
  GLADIATOR: "You've got the base. Now we push the ceiling.",
  CHAMPION: "You came ready. Let's get after it.",
};

const FORGE_ICONS = [
  { label: 'LEVEL', icon: '⚡' },
  { label: 'GOAL', icon: '🎯' },
  { label: 'GEAR', icon: '🔧' },
  { label: 'DAYS', icon: '📅' },
];

let msgCounter = 0;
function mkId() { return `msg_${++msgCounter}`; }

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useUser();

  const [chatPhase, setChatPhase] = useState<ChatPhase>('chat');
  const [questionStep, setQuestionStep] = useState<QuestionStep>('intro');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [activeOptions, setActiveOptions] = useState<QuestionStep | null>(null);

  const [consistency, setConsistency] = useState<ConsistencyType | null>(null);
  const [newGoal, setNewGoal] = useState<NewGoalType | null>(null);
  const [equipment, setEquipment] = useState<NewEquipmentType[]>([]);
  const [trainingDays, setTrainingDays] = useState<TrainingDaysType | null>(null);

  const [tier, setTier] = useState<TierType>('WARRIOR');
  const [planSummary, setPlanSummary] = useState('');
  const [planFocus, setPlanFocus] = useState('');
  const [coachSignOff, setCoachSignOff] = useState('');

  const scrollRef = useRef<ScrollView>(null);
  const screenFade = useRef(new Animated.Value(0)).current;

  const forgeAnims = useRef(FORGE_ICONS.map(() => new Animated.Value(0))).current;
  const forgeFade = useRef(new Animated.Value(0)).current;
  const revealFade = useRef(new Animated.Value(0)).current;
  const revealScale = useRef(new Animated.Value(0.92)).current;
  const ringGlow = useRef(new Animated.Value(0)).current;
  const progressDots = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;

  const topPad = Platform.OS === 'web' ? 60 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const addCoachMessage = useCallback((text: string, delay = 0) => {
    return new Promise<void>(resolve => {
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          setMessages(prev => [...prev, { id: mkId(), role: 'coach', text }]);
          setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
          resolve();
        }, 900);
      }, delay);
    });
  }, []);

  const addUserMessage = useCallback((text: string) => {
    setMessages(prev => [...prev, { id: mkId(), role: 'user', text }]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, []);

  const lightDot = useCallback((dotIndex: number) => {
    Animated.timing(progressDots[dotIndex], {
      toValue: 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [progressDots]);

  useEffect(() => {
    Animated.timing(screenFade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    runIntro();
  }, []);

  async function runIntro() {
    await addCoachMessage("Hey — I'm Coach L, your guide inside the arena.", 400);
    await addCoachMessage("To build a training plan that actually fits your life, I need to ask you a few quick questions. Takes about 30 seconds.", 300);
    await addCoachMessage("Let's start.", 200);
    lightDot(0);
    setActiveOptions('q1');
    setQuestionStep('q1');
    await addCoachMessage("Where are you at right now with training consistency?", 300);
  }

  async function handleConsistencySelect(value: ConsistencyType) {
    setActiveOptions(null);
    setConsistency(value);
    const label = CONSISTENCY_OPTIONS.find(o => o.value === value)!.label;
    addUserMessage(label);
    await addCoachMessage(CONSISTENCY_RESPONSES[value], 200);
    lightDot(1);
    setActiveOptions('q2');
    setQuestionStep('q2');
    await addCoachMessage("What's driving you right now — what do you want from this?", 200);
  }

  async function handleGoalSelect(value: NewGoalType) {
    setActiveOptions(null);
    setNewGoal(value);
    const label = GOAL_OPTIONS.find(o => o.value === value)!.label;
    addUserMessage(label);
    await addCoachMessage(GOAL_RESPONSES[value], 200);
    lightDot(2);
    setActiveOptions('q3');
    setQuestionStep('q3');
    await addCoachMessage("What gear have you got to work with?", 200);
  }

  function toggleEquipment(value: NewEquipmentType) {
    setEquipment(prev => {
      if (value === 'bodyweight') {
        return ['bodyweight'];
      }
      const withoutBW = prev.filter(e => e !== 'bodyweight');
      if (withoutBW.includes(value)) {
        const next = withoutBW.filter(e => e !== value);
        return next.length === 0 ? ['bodyweight'] : next;
      }
      return [...withoutBW, value];
    });
  }

  async function handleEquipmentConfirm() {
    const eq = equipment.length === 0 ? (['bodyweight'] as NewEquipmentType[]) : equipment;
    setEquipment(eq);
    setActiveOptions(null);
    const label = eq.length === 1 && eq[0] === 'bodyweight'
      ? 'Bodyweight only'
      : eq.map(e => EQUIPMENT_OPTIONS.find(o => o.value === e)!.label).join(', ');
    addUserMessage(label);
    await addCoachMessage(getEquipmentResponse(eq), 200);
    lightDot(3);
    setActiveOptions('q4');
    setQuestionStep('q4');
    await addCoachMessage("Last one. How many days a week can you realistically commit?", 200);
  }

  async function handleDaysSelect(value: TrainingDaysType) {
    setActiveOptions(null);
    setTrainingDays(value);
    const label = DAYS_OPTIONS.find(o => o.value === value)!.label;
    addUserMessage(label);
    await addCoachMessage("Locked in. Give me a second — I'm building your plan.", 200);
    setQuestionStep('done');
    setTimeout(() => startForge(value), 600);
  }

  function applySkipDefaults() {
    const defaultConsistency: ConsistencyType = 'some_weeks';
    const defaultGoal: NewGoalType = 'improve_fitness';
    const defaultEquipment: NewEquipmentType[] = ['bodyweight'];
    const defaultDays: TrainingDaysType = '3';
    setConsistency(defaultConsistency);
    setNewGoal(defaultGoal);
    setEquipment(defaultEquipment);
    setTrainingDays(defaultDays);
    setActiveOptions(null);
    setMessages([]);
    setIsTyping(false);
    setQuestionStep('done');
    startForge(defaultDays, defaultConsistency, defaultGoal, defaultEquipment);
  }

  function startForge(
    days?: TrainingDaysType,
    cons?: ConsistencyType,
    goal?: NewGoalType,
    eq?: NewEquipmentType[]
  ) {
    const resolvedDays = days ?? trainingDays ?? '3';
    const resolvedCons = cons ?? consistency ?? 'some_weeks';
    const resolvedGoal = goal ?? newGoal ?? 'improve_fitness';
    const resolvedEq = eq ?? equipment;
    const finalEq = resolvedEq.length === 0 ? (['bodyweight'] as NewEquipmentType[]) : resolvedEq;

    const computedTier = assignTier(resolvedCons, resolvedDays, resolvedGoal, finalEq);
    const { summary, focus } = buildPlanSummary(resolvedDays, finalEq, resolvedGoal);
    const signOff = COACH_SIGN_OFFS[computedTier];

    setTier(computedTier);
    setPlanSummary(summary);
    setPlanFocus(focus);
    setCoachSignOff(signOff);

    setChatPhase('forge');
    Animated.timing(forgeFade, { toValue: 1, duration: 400, useNativeDriver: true }).start(() => {
      FORGE_ICONS.forEach((_, i) => {
        setTimeout(() => {
          Animated.timing(forgeAnims[i], { toValue: 1, duration: 400, useNativeDriver: true }).start();
        }, i * 600);
      });
      setTimeout(() => {
        setChatPhase('reveal');
        Animated.parallel([
          Animated.timing(revealFade, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.spring(revealScale, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true }),
        ]).start();
        Animated.loop(
          Animated.sequence([
            Animated.timing(ringGlow, { toValue: 1, duration: 1800, useNativeDriver: true }),
            Animated.timing(ringGlow, { toValue: 0.4, duration: 1800, useNativeDriver: true }),
          ])
        ).start();

        const finalLevel = mapConsistencyToLevel(resolvedCons);
        const finalGoalMapped = mapNewGoalToGoal(resolvedGoal);
        const finalEquipMapped = mapNewEquipmentToEquipment(finalEq);

        saveProfile({
          level: finalLevel,
          goal: finalGoalMapped,
          equipment: finalEquipMapped,
          onboardingComplete: true,
          consistency: resolvedCons,
          newGoal: resolvedGoal,
          newEquipment: finalEq,
          trainingDays: resolvedDays,
          tier: computedTier,
          planSummary: summary,
          planFocus: focus,
          coachSignOff: signOff,
        });
      }, FORGE_ICONS.length * 600 + 800);
    });
  }

  const handleBeginTraining = () => {
    router.replace('/home');
  };

  if (chatPhase === 'forge') {
    return (
      <Animated.View style={[styles.forgeContainer, { opacity: forgeFade }]}>
        <Text style={styles.forgeHeader}>FORGING YOUR PLAN</Text>
        <View style={styles.forgeIcons}>
          {FORGE_ICONS.map((item, i) => (
            <Animated.View
              key={item.label}
              style={[
                styles.forgeIconWrap,
                {
                  opacity: forgeAnims[i],
                  transform: [{ scale: forgeAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }],
                },
              ]}
            >
              <View style={styles.forgeIconCircle}>
                <Text style={styles.forgeIconEmoji}>{item.icon}</Text>
              </View>
              <Text style={styles.forgeIconLabel}>{item.label}</Text>
            </Animated.View>
          ))}
        </View>
        <EmberParticles />
      </Animated.View>
    );
  }

  if (chatPhase === 'reveal') {
    const tierData = TIER_DATA[tier];
    return (
      <Animated.View
        style={[
          styles.revealContainer,
          { paddingTop: topPad, paddingBottom: botPad + 16, opacity: revealFade, transform: [{ scale: revealScale }] },
        ]}
      >
        <View style={styles.revealInner}>
          <Animated.View
            style={[
              styles.revealRing,
              { borderColor: tierData.colour, shadowColor: tierData.colour, opacity: ringGlow },
            ]}
          />
          <Text style={[styles.revealReadyLabel, { color: tierData.colour }]}>YOUR PLAN IS READY</Text>
          <Text style={[styles.revealTierName, { color: tierData.colour }]}>{tierData.name}</Text>
          <Text style={styles.revealSummary}>{planSummary}</Text>
          <Text style={styles.revealFocus}>{planFocus}</Text>
          <View style={styles.revealDivider} />
          <View style={styles.revealCoachRow}>
            <View style={styles.revealAvatar}><Text style={styles.revealAvatarText}>L</Text></View>
            <View style={styles.revealBubble}>
              <Text style={styles.revealCoachText}>"{coachSignOff}"</Text>
            </View>
          </View>
          <Pressable
            onPress={handleBeginTraining}
            style={({ pressed }) => [styles.beginBtn, { opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={styles.beginBtnText}>BEGIN TRAINING →</Text>
          </Pressable>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.container, { paddingTop: topPad, opacity: screenFade }]}>
      <View style={[styles.header]}>
        <View style={styles.progressDots}>
          {progressDots.map((anim, i) => (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [Colors.border, Colors.arenaGold],
                  }),
                  transform: [{
                    scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }),
                  }],
                },
              ]}
            />
          ))}
        </View>
        {questionStep !== 'done' && (
          <Pressable
            onPress={applySkipDefaults}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.skipText}>SKIP</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map(msg => (
          <View
            key={msg.id}
            style={msg.role === 'coach' ? styles.coachRow : styles.userRow}
          >
            {msg.role === 'coach' && (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>L</Text>
              </View>
            )}
            <View style={[
              styles.bubble,
              msg.role === 'user' ? styles.userBubble : styles.coachBubble,
            ]}>
              <Text style={[styles.bubbleText, msg.role === 'user' && styles.userBubbleText]}>
                {msg.text}
              </Text>
            </View>
          </View>
        ))}

        {isTyping && (
          <View style={styles.coachRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>L</Text>
            </View>
            <View style={styles.coachBubble}>
              <View style={styles.typingRow}>
                {[0, 1, 2].map(i => <TypingDot key={i} delay={i * 200} />)}
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {activeOptions === 'q1' && !isTyping && (
        <OptionsPanel>
          {CONSISTENCY_OPTIONS.map(opt => (
            <OptionCard
              key={opt.value}
              label={opt.label}
              sub={opt.sub}
              onPress={() => handleConsistencySelect(opt.value)}
            />
          ))}
        </OptionsPanel>
      )}

      {activeOptions === 'q2' && !isTyping && (
        <OptionsPanel>
          {GOAL_OPTIONS.map(opt => (
            <OptionCard
              key={opt.value}
              label={opt.label}
              sub={opt.sub}
              onPress={() => handleGoalSelect(opt.value)}
            />
          ))}
        </OptionsPanel>
      )}

      {activeOptions === 'q3' && !isTyping && (
        <OptionsPanel>
          <View style={styles.equipGrid}>
            {EQUIPMENT_OPTIONS.map(opt => {
              const selected = equipment.includes(opt.value);
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => toggleEquipment(opt.value)}
                  style={({ pressed }) => [
                    styles.equipCard,
                    selected && styles.equipCardSelected,
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  {selected && <View style={styles.equipCheck}><Text style={styles.equipCheckMark}>✓</Text></View>}
                  <Text style={[styles.equipLabel, selected && styles.equipLabelSelected]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            onPress={handleEquipmentConfirm}
            disabled={equipment.length === 0}
            style={({ pressed }) => [
              styles.continueBtn,
              equipment.length === 0 && styles.continueBtnDisabled,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.continueBtnText}>CONFIRM →</Text>
          </Pressable>
        </OptionsPanel>
      )}

      {activeOptions === 'q4' && !isTyping && (
        <OptionsPanel>
          {DAYS_OPTIONS.map(opt => (
            <OptionCard
              key={opt.value}
              label={opt.label}
              sub={opt.sub}
              onPress={() => handleDaysSelect(opt.value)}
            />
          ))}
        </OptionsPanel>
      )}
    </Animated.View>
  );
}

function OptionsPanel({ children }: { children: React.ReactNode }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[styles.optionsPanel, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

function OptionCard({ label, sub, onPress }: { label: string; sub: string; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const handlePressIn = () => Animated.timing(scale, { toValue: 0.97, duration: 80, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({ pressed }) => [styles.optionCard, pressed && styles.optionCardPressed]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Text style={styles.optionLabel}>{label}</Text>
        {sub ? <Text style={styles.optionSub}>{sub}</Text> : null}
      </Animated.View>
    </Pressable>
  );
}

function TypingDot({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: false }),
        Animated.timing(anim, { toValue: 0.3, duration: 300, useNativeDriver: false }),
        Animated.delay(Math.max(0, 300 - delay)),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.typingDot, { opacity: anim }]} />;
}

function EmberParticle({ x, startY, size }: { x: number; startY: number; size: number }) {
  const y = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = () => {
      y.setValue(0);
      opacity.setValue(0);
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 400, useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(y, { toValue: -120, duration: 2800, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 2800, useNativeDriver: true }),
        ]),
      ]).start(() => setTimeout(loop, Math.random() * 1200));
    };
    setTimeout(loop, Math.random() * 2000);
  }, []);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        bottom: startY,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: Colors.arenaGold,
        opacity,
        transform: [{ translateY: y }],
      }}
    />
  );
}

const EMBER_POSITIONS = [
  { x: 60, startY: 40, size: 3 },
  { x: 140, startY: 20, size: 2 },
  { x: 220, startY: 50, size: 2.5 },
  { x: 310, startY: 30, size: 2 },
  { x: 380, startY: 45, size: 3.5 },
];

function EmberParticles() {
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      {EMBER_POSITIONS.map((p, i) => (
        <EmberParticle key={i} {...p} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  progressDots: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  skipText: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 12,
    color: Colors.stoneGrey,
    letterSpacing: 2,
  },
  scroll: {
    padding: 20,
    gap: 12,
  },
  coachRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    maxWidth: '90%',
    alignSelf: 'flex-start',
  },
  userRow: {
    alignSelf: 'flex-end',
    maxWidth: '78%',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.arenaGold,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginBottom: 2,
  },
  avatarText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    color: Colors.arenaBlack,
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 40,
    justifyContent: 'center',
  },
  coachBubble: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.arenaGold,
    borderTopRightRadius: 4,
  },
  bubbleText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.white,
    lineHeight: 22,
  },
  userBubbleText: {
    color: Colors.championGold,
    fontFamily: 'Inter_500Medium',
  },
  typingRow: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.arenaGold,
  },
  optionsPanel: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 8,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.arenaBlack,
  },
  optionCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 44,
  },
  optionCardPressed: {
    borderColor: Colors.arenaGold,
    backgroundColor: Colors.arenaGold + '12',
  },
  optionLabel: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 15,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  optionSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.stoneGrey,
    marginTop: 2,
  },
  equipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  equipCard: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: '#1A1A1A',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  equipCardSelected: {
    borderColor: Colors.arenaGold,
    backgroundColor: Colors.arenaGold + '18',
  },
  equipCheck: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.arenaGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  equipCheckMark: {
    fontSize: 10,
    color: Colors.arenaBlack,
    fontFamily: 'Oswald_700Bold',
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
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  continueBtnDisabled: {
    backgroundColor: Colors.border,
  },
  continueBtnText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 14,
    letterSpacing: 3,
    color: Colors.arenaBlack,
  },

  forgeContainer: {
    flex: 1,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 48,
  },
  forgeHeader: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 22,
    letterSpacing: 6,
    color: Colors.arenaGold,
    textAlign: 'center',
  },
  forgeIcons: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  forgeIconWrap: {
    alignItems: 'center',
    gap: 8,
  },
  forgeIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: Colors.arenaGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgeIconEmoji: {
    fontSize: 22,
  },
  forgeIconLabel: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 10,
    letterSpacing: 2,
    color: Colors.arenaGold,
  },

  revealContainer: {
    flex: 1,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  revealInner: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  revealRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 24,
    shadowOpacity: 0.8,
    marginBottom: 8,
  },
  revealReadyLabel: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 11,
    letterSpacing: 4,
  },
  revealTierName: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 38,
    letterSpacing: 6,
  },
  revealSummary: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.white,
    textAlign: 'center',
    marginTop: 4,
  },
  revealFocus: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.stoneGrey,
    textAlign: 'center',
    lineHeight: 20,
  },
  revealDivider: {
    width: '100%',
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  revealCoachRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    width: '100%',
  },
  revealAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.arenaGold,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  revealAvatarText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 15,
    color: Colors.arenaBlack,
  },
  revealBubble: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderTopLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  revealCoachText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.white,
    lineHeight: 21,
    fontStyle: 'italic',
  },
  beginBtn: {
    marginTop: 8,
    backgroundColor: Colors.arenaGold,
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 40,
    width: '100%',
    alignItems: 'center',
  },
  beginBtnText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    letterSpacing: 3,
    color: Colors.arenaBlack,
  },
});
