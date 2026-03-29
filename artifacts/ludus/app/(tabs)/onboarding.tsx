import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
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

const STEP_TO_PROGRESS: Record<QuestionStep, number> = {
  intro: 0,
  q1: 0.08,
  q2: 0.33,
  q3: 0.58,
  q4: 0.83,
  done: 1,
};

let msgCounter = 0;
function mkId() { return `msg_${++msgCounter}`; }

// ─── Animated Message Bubble ───────────────────────────────────────────────
function AnimatedMessage({
  msg,
  showAvatar,
  isNewTurn,
}: {
  msg: Message;
  showAvatar: boolean;
  isNewTurn: boolean;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(msg.role === 'coach' ? -8 : 8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: msg.role === 'coach' ? 250 : 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: msg.role === 'coach' ? 250 : 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  if (msg.role === 'user') {
    return (
      <Animated.View
        style={[
          styles.userRow,
          { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
        ]}
      >
        <View style={[styles.bubble, styles.userBubble]}>
          <Text style={[styles.bubbleText, styles.userBubbleText]}>{msg.text}</Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.coachRow,
        isNewTurn && styles.coachRowNewTurn,
        { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
      ]}
    >
      {showAvatar ? (
        <View style={styles.avatarRing}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>L</Text>
          </View>
        </View>
      ) : (
        <View style={styles.avatarSpacer} />
      )}
      <View style={[styles.bubble, styles.coachBubble]}>
        <Text style={styles.bubbleText}>{msg.text}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Progress Bar ──────────────────────────────────────────────────────────
function ProgressBar({ step }: { step: QuestionStep }) {
  const progress = useRef(new Animated.Value(STEP_TO_PROGRESS[step])).current;
  const stepLabel = step === 'intro' || step === 'done' ? null
    : ({ q1: '1 of 4', q2: '2 of 4', q3: '3 of 4', q4: '4 of 4' } as Record<string, string>)[step];

  useEffect(() => {
    Animated.timing(progress, {
      toValue: STEP_TO_PROGRESS[step],
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [step]);

  return (
    <View style={styles.progressBarContainer}>
      <View style={styles.progressBarTrack}>
        <Animated.View
          style={[
            styles.progressBarFill,
            {
              width: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
          accessibilityLabel={stepLabel ? `Step ${stepLabel}` : 'Onboarding progress'}
          accessibilityRole="progressbar"
        />
      </View>
      {stepLabel && <Text style={styles.progressLabel}>{stepLabel}</Text>}
    </View>
  );
}

// ─── Selection Card ────────────────────────────────────────────────────────
function OptionCard({
  label,
  sub,
  onPress,
  enterDelay = 0,
}: {
  label: string;
  sub: string;
  onPress: () => void;
  enterDelay?: number;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;
  const enterAnim = useRef(new Animated.Value(0)).current;
  const enterSlide = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(enterAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(enterSlide, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }, enterDelay);
  }, []);

  const handlePressIn = () => {
    Animated.parallel([
      Animated.timing(scale, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(borderAnim, { toValue: 1, duration: 100, useNativeDriver: false }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
      Animated.timing(borderAnim, { toValue: 0, duration: 150, useNativeDriver: false }),
    ]).start();
  };

  const leftBorderWidth = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 2],
  });

  const cardBg = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#141414', 'rgba(212,168,83,0.08)'],
  });

  return (
    <Animated.View
      style={[
        { opacity: enterAnim, transform: [{ translateY: enterSlide }, { scale }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={{ minHeight: 44 }}
      >
        <Animated.View style={[styles.optionCard, { borderLeftWidth: leftBorderWidth, borderLeftColor: Colors.arenaGold, backgroundColor: cardBg }]}>
          <Text style={styles.optionLabel}>{label}</Text>
          {sub ? <Text style={styles.optionSub}>{sub}</Text> : null}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Options Panel ─────────────────────────────────────────────────────────
function OptionsPanel({ children }: { children: React.ReactNode }) {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.optionsPanel,
        { opacity: anim, transform: [{ translateY: slide }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ─── Individual Equipment Chip ─────────────────────────────────────────────
function EquipChip({
  opt,
  selected,
  onToggle,
  enterDelay,
}: {
  opt: { value: NewEquipmentType; label: string };
  selected: boolean;
  onToggle: (v: NewEquipmentType) => void;
  enterDelay: number;
}) {
  const enterAnim = useRef(new Animated.Value(0)).current;
  const enterSlide = useRef(new Animated.Value(10)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkScale = useRef(new Animated.Value(selected ? 1 : 0)).current;
  const prevSelected = useRef(selected);

  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(enterAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(enterSlide, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    }, enterDelay);
  }, []);

  useEffect(() => {
    if (selected !== prevSelected.current) {
      prevSelected.current = selected;
      if (selected) {
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.05, duration: 100, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1.0, duration: 80, useNativeDriver: true }),
        ]).start();
        Animated.spring(checkScale, {
          toValue: 1,
          useNativeDriver: true,
          tension: 220,
          friction: 10,
        }).start();
      } else {
        Animated.timing(checkScale, { toValue: 0, duration: 80, useNativeDriver: true }).start();
      }
    }
  }, [selected]);

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onToggle(opt.value);
  };

  return (
    <Animated.View
      style={{
        opacity: enterAnim,
        transform: [{ translateY: enterSlide }, { scale: scaleAnim }],
      }}
    >
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={opt.label}
        accessibilityState={{ selected }}
        style={[styles.equipCard, selected && styles.equipCardSelected]}
      >
        <Animated.View
          style={[
            styles.equipCheck,
            { transform: [{ scale: checkScale }], opacity: checkScale },
          ]}
        >
          <Text style={styles.equipCheckMark}>✓</Text>
        </Animated.View>
        <Text style={[styles.equipLabel, selected && styles.equipLabelSelected]}>
          {opt.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ─── Inline Equipment Panel ────────────────────────────────────────────────
function InlineEquipmentPanel({
  equipment,
  onToggle,
  onConfirm,
}: {
  equipment: NewEquipmentType[];
  onToggle: (v: NewEquipmentType) => void;
  onConfirm: () => void;
}) {
  const panelEnterAnim = useRef(new Animated.Value(0)).current;
  const panelEnterSlide = useRef(new Animated.Value(14)).current;
  const confirmScale = useRef(new Animated.Value(1)).current;
  const confirmFade = useRef(new Animated.Value(0)).current;
  const confirmSlide = useRef(new Animated.Value(10)).current;
  const hasSelection = equipment.length > 0;
  const prevHasSelection = useRef(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(panelEnterAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.timing(panelEnterSlide, { toValue: 0, duration: 280, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (hasSelection && !prevHasSelection.current) {
      Animated.parallel([
        Animated.timing(confirmFade, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(confirmSlide, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    } else if (!hasSelection && prevHasSelection.current) {
      Animated.parallel([
        Animated.timing(confirmFade, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(confirmSlide, { toValue: 10, duration: 150, useNativeDriver: true }),
      ]).start();
    }
    prevHasSelection.current = hasSelection;
  }, [hasSelection]);

  const handleConfirmPressIn = () =>
    Animated.timing(confirmScale, { toValue: 0.97, duration: 80, useNativeDriver: true }).start();
  const handleConfirmPressOut = () =>
    Animated.timing(confirmScale, { toValue: 1, duration: 120, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={[
        styles.inlineEquipPanel,
        { opacity: panelEnterAnim, transform: [{ translateY: panelEnterSlide }] },
      ]}
    >
      <Text style={styles.equipHintLabel}>Pick all that apply</Text>
      <View style={styles.equipGrid}>
        {EQUIPMENT_OPTIONS.map((opt, i) => (
          <EquipChip
            key={opt.value}
            opt={opt}
            selected={equipment.includes(opt.value)}
            onToggle={onToggle}
            enterDelay={i * 80}
          />
        ))}
      </View>

      <Animated.View
        style={{
          opacity: confirmFade,
          transform: [{ translateY: confirmSlide }, { scale: confirmScale }],
          marginTop: 12,
          pointerEvents: hasSelection ? 'auto' : 'none',
        }}
      >
        <Pressable
          onPress={hasSelection ? onConfirm : undefined}
          onPressIn={hasSelection ? handleConfirmPressIn : undefined}
          onPressOut={hasSelection ? handleConfirmPressOut : undefined}
          disabled={!hasSelection}
          accessibilityRole="button"
          accessibilityLabel="Confirm equipment selection"
          style={[styles.continueBtn, styles.continueBtnActive]}
        >
          <Text style={[styles.continueBtnText, styles.continueBtnTextActive]}>
            CONFIRM →
          </Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

// ─── Typing Indicator ──────────────────────────────────────────────────────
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

// ─── Ember Particles ───────────────────────────────────────────────────────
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

// ─── Main Screen ───────────────────────────────────────────────────────────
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

  const [isScrolled, setIsScrolled] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const screenFade = useRef(new Animated.Value(0)).current;

  const forgeAnims = useRef(FORGE_ICONS.map(() => new Animated.Value(0))).current;
  const forgeFade = useRef(new Animated.Value(0)).current;
  const revealFade = useRef(new Animated.Value(0)).current;
  const revealScale = useRef(new Animated.Value(0.92)).current;
  const ringGlow = useRef(new Animated.Value(0)).current;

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

  useEffect(() => {
    Animated.timing(screenFade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    runIntro();
  }, []);

  async function runIntro() {
    await addCoachMessage("Hey — I'm Coach L, your guide inside the arena.", 400);
    await addCoachMessage("To build a training plan that actually fits your life, I need to ask you a few quick questions. Takes about 30 seconds.", 300);
    await addCoachMessage("Let's start.", 200);
    setQuestionStep('q1');
    setActiveOptions('q1');
    await addCoachMessage("Where are you at right now with training consistency?", 300);
  }

  async function handleConsistencySelect(value: ConsistencyType) {
    setActiveOptions(null);
    setConsistency(value);
    const label = CONSISTENCY_OPTIONS.find(o => o.value === value)!.label;
    addUserMessage(label);
    await addCoachMessage(CONSISTENCY_RESPONSES[value], 400);
    setQuestionStep('q2');
    setActiveOptions('q2');
    await addCoachMessage("What's driving you right now — what do you want from this?", 200);
  }

  async function handleGoalSelect(value: NewGoalType) {
    setActiveOptions(null);
    setNewGoal(value);
    const label = GOAL_OPTIONS.find(o => o.value === value)!.label;
    addUserMessage(label);
    await addCoachMessage(GOAL_RESPONSES[value], 400);
    setQuestionStep('q3');
    setActiveOptions('q3');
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
    await addCoachMessage(getEquipmentResponse(eq), 400);
    setQuestionStep('q4');
    setActiveOptions('q4');
    await addCoachMessage("Last one. How many days a week can you realistically commit?", 200);
  }

  async function handleDaysSelect(value: TrainingDaysType) {
    setActiveOptions(null);
    setTrainingDays(value);
    const label = DAYS_OPTIONS.find(o => o.value === value)!.label;
    addUserMessage(label);
    await addCoachMessage("Locked in. Give me a second — I'm building your plan.", 400);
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

  // Build message list with avatar grouping and turn tracking
  const messagesWithAvatar = messages.map((msg, i) => {
    const showAvatar =
      msg.role === 'coach' &&
      (i === 0 || messages[i - 1].role !== 'coach');
    const isNewTurn =
      msg.role === 'coach' &&
      i > 0 &&
      messages[i - 1].role === 'user';
    return { msg, showAvatar, isNewTurn };
  });

  return (
    <Animated.View style={[styles.container, { paddingTop: topPad, opacity: screenFade }]}>
      {/* Progress bar */}
      <ProgressBar step={questionStep} />

      {/* Header row */}
      <View style={styles.header}>
        <View style={styles.headerLeft} />
        {questionStep !== 'done' && (
          <Pressable
            onPress={applySkipDefaults}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
          >
            <Text style={styles.skipText}>SKIP</Text>
          </Pressable>
        )}
      </View>

      <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={(e) => setIsScrolled(e.nativeEvent.contentOffset.y > 24)}
        scrollEventThrottle={16}
      >
        {messagesWithAvatar.map(({ msg, showAvatar, isNewTurn }) => (
          <AnimatedMessage key={msg.id} msg={msg} showAvatar={showAvatar} isNewTurn={isNewTurn} />
        ))}

        {isTyping && (
          <View style={styles.coachRow}>
            <View style={styles.avatarRing}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>L</Text>
              </View>
            </View>
            <View style={[styles.bubble, styles.coachBubble]}>
              <View style={styles.typingRow}>
                {[0, 1, 2].map(i => <TypingDot key={i} delay={i * 200} />)}
              </View>
            </View>
          </View>
        )}

        {activeOptions === 'q3' && !isTyping && (
          <InlineEquipmentPanel
            equipment={equipment}
            onToggle={toggleEquipment}
            onConfirm={handleEquipmentConfirm}
          />
        )}
      </ScrollView>

      {isScrolled && (
        <LinearGradient
          colors={['#0D0D0D', 'transparent']}
          style={styles.scrollTopFade}
        />
      )}
      </View>

      {activeOptions === 'q1' && !isTyping && (
        <OptionsPanel>
          {CONSISTENCY_OPTIONS.map((opt, i) => (
            <OptionCard
              key={opt.value}
              label={opt.label}
              sub={opt.sub}
              enterDelay={i * 150}
              onPress={() => handleConsistencySelect(opt.value)}
            />
          ))}
        </OptionsPanel>
      )}

      {activeOptions === 'q2' && !isTyping && (
        <OptionsPanel>
          {GOAL_OPTIONS.map((opt, i) => (
            <OptionCard
              key={opt.value}
              label={opt.label}
              sub={opt.sub}
              enterDelay={i * 150}
              onPress={() => handleGoalSelect(opt.value)}
            />
          ))}
        </OptionsPanel>
      )}

      {activeOptions === 'q4' && !isTyping && (
        <OptionsPanel>
          {DAYS_OPTIONS.map((opt, i) => (
            <OptionCard
              key={opt.value}
              label={opt.label}
              sub={opt.sub}
              enterDelay={i * 150}
              onPress={() => handleDaysSelect(opt.value)}
            />
          ))}
        </OptionsPanel>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },

  // ── Progress Bar ─────────────────────────────────────────────────────────
  progressBarContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#2A2A2A',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.arenaGold,
  },
  progressLabel: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 11,
    letterSpacing: 1.5,
    color: '#8A8A8A',
    minWidth: 36,
    textAlign: 'right',
  },

  // ── Header ────────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  headerLeft: {
    flex: 1,
  },
  skipText: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 12,
    color: '#8A8A8A',
    letterSpacing: 2,
  },

  // ── Chat ──────────────────────────────────────────────────────────────────
  scroll: {
    padding: 20,
    gap: 8,
  },
  coachRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },
  coachRowNewTurn: {
    marginTop: 24,
  },
  userRow: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
  },
  avatarRing: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: Colors.arenaGold + '55',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginBottom: 2,
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.arenaGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarSpacer: {
    width: 38,
    flexShrink: 0,
  },
  avatarText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 15,
    color: '#0D0D0D',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexShrink: 1,
  },
  coachBubble: {
    backgroundColor: 'transparent',
    flexShrink: 1,
  },
  userBubble: {
    backgroundColor: '#1F1F1F',
    borderWidth: 1,
    borderColor: Colors.arenaGold,
    borderTopRightRadius: 4,
  },
  bubbleText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#E5E5E5',
    lineHeight: 26,
    flexWrap: 'wrap',
  },
  userBubbleText: {
    color: '#F5F5F5',
    fontFamily: 'Inter_500Medium',
    fontWeight: '500',
  },

  // ── Typing ────────────────────────────────────────────────────────────────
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

  // ── Options Panel ─────────────────────────────────────────────────────────
  optionsPanel: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 32,
    gap: 12,
    backgroundColor: '#0D0D0D',
  },
  optionCard: {
    backgroundColor: '#141414',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 20,
    minHeight: 44,
  },
  optionLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    color: '#F5F5F5',
  },
  optionSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#6A6A6A',
    marginTop: 6,
    lineHeight: 20,
  },

  // ── Equipment Grid ────────────────────────────────────────────────────────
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
    borderColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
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
    color: '#0D0D0D',
    fontFamily: 'Oswald_700Bold',
  },
  equipLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: '#8A8A8A',
  },
  equipLabelSelected: {
    color: '#F5F5F5',
    fontFamily: 'Inter_600SemiBold',
  },
  inlineEquipPanel: {
    marginTop: 16,
    paddingLeft: 48,
    paddingRight: 4,
  },
  equipHintLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#6A6A6A',
    marginBottom: 10,
  },
  continueBtn: {
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    minHeight: 44,
  },
  continueBtnActive: {
    backgroundColor: Colors.arenaGold,
  },
  continueBtnDisabled: {
    backgroundColor: '#2A2A2A',
  },
  continueBtnText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 14,
    letterSpacing: 3,
    color: '#8A8A8A',
  },
  continueBtnTextActive: {
    color: '#0D0D0D',
  },
  scrollTopFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 40,
    zIndex: 10,
    pointerEvents: 'none',
  },

  // ── Forge ─────────────────────────────────────────────────────────────────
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

  // ── Reveal ────────────────────────────────────────────────────────────────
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
    color: '#F5F5F5',
    textAlign: 'center',
    marginTop: 4,
  },
  revealFocus: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#8A8A8A',
    textAlign: 'center',
    lineHeight: 20,
  },
  revealDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#2A2A2A',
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
    color: '#0D0D0D',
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
    color: '#F5F5F5',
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
    minHeight: 44,
  },
  beginBtnText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    letterSpacing: 3,
    color: '#0D0D0D',
  },
});
