import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  TrainingConsistencyType,
  SessionDurationType,
  EquipmentLevelType,
  PrimaryGoalType,
  mapTrainingConsistencyToLevel,
  mapPrimaryGoalToGoal,
  mapEquipmentLevelToEquipment,
  useUser,
} from '@/context/UserContext';

const GOLD = '#D4A84B';
const BG = '#1C1C1E';
const COACH_BUBBLE_BG = '#2C2C2E';
const USER_BUBBLE_BG = '#3A3A3C';
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_SECONDARY = '#8E8E93';
const PROGRESS_INACTIVE = '#3A3A3C';

type QuestionStep = 'intro' | 'name' | 'q1' | 'q2' | 'q3' | 'q4' | 'done';

interface Message {
  id: string;
  role: 'coach' | 'user';
  text: string;
}

const CONSISTENCY_OPTIONS: { value: TrainingConsistencyType; label: string }[] = [
  { value: 'starting', label: 'Starting from scratch' },
  { value: 'some_weeks', label: 'I train some weeks' },
  { value: 'consistent', label: "I'm consistent" },
];

const CONSISTENCY_REPLIES: Record<TrainingConsistencyType, string> = {
  starting: "No worries — everyone starts somewhere. That's exactly what I'm here for. We'll build your foundation together.",
  some_weeks: "Got it — life gets busy. Let's find a rhythm that sticks, even on the crazy weeks.",
  consistent: "Love that. Let's make sure we keep that momentum and take it up a level.",
};

const DURATION_OPTIONS: { value: SessionDurationType; label: string }[] = [
  { value: '10-15', label: '10-15 mins' },
  { value: '20-30', label: '20-30 mins' },
  { value: '30+', label: '30+ mins' },
];

const DURATION_REPLIES: Record<SessionDurationType, string> = {
  '10-15': "Short and sharp — I can work with that. You'll be surprised what we can do in 15 minutes.",
  '20-30': "Perfect. That's the sweet spot for a solid session without burning out your schedule.",
  '30+': "Nice — we've got room to work. I'll make sure every minute counts.",
};

const EQUIPMENT_OPTIONS: { value: EquipmentLevelType; label: string }[] = [
  { value: 'bodyweight', label: 'Just my body' },
  { value: 'basic', label: 'Basic gear (bands, DBs)' },
  { value: 'full_gym', label: 'Full home gym' },
];

const EQUIPMENT_REPLIES: Record<EquipmentLevelType, string> = {
  bodyweight: "Your body is all the equipment you need. Ancient gladiators trained with less — you've got this.",
  basic: "Bands and dumbbells? That opens up a lot. We'll put them to good use.",
  full_gym: "Now we're talking. Let's make that investment work for you.",
};

const GOAL_OPTIONS: { value: PrimaryGoalType; label: string }[] = [
  { value: 'strength', label: 'Get stronger' },
  { value: 'fat_loss', label: 'Burn fat / lean out' },
  { value: 'endurance', label: 'Build endurance' },
  { value: 'wellness', label: 'Feel better overall' },
];

const GOAL_REPLIES: Record<PrimaryGoalType, string> = {
  strength: "Strength it is. We're going to build you into a force.",
  fat_loss: "Let's torch it. High intensity, smart recovery — you'll see results fast.",
  endurance: "Endurance separates good from great. We'll build your engine.",
  wellness: "That's what it's all about. Move better, feel better, live better.",
};

const STEP_PROGRESS: Record<QuestionStep, number> = {
  intro: 0,
  name: 0,
  q1: 1,
  q2: 2,
  q3: 3,
  q4: 4,
  done: 4,
};

const STEP_LABEL: Partial<Record<QuestionStep, string>> = {
  q1: '1 of 4',
  q2: '2 of 4',
  q3: '3 of 4',
  q4: '4 of 4',
};

let msgCounter = 0;
function mkId() { return `msg_${++msgCounter}`; }

// ─── Segmented Progress Bar ───────────────────────────────────────────────────
function SegmentedProgressBar({ step, onSkip, showSkip }: {
  step: QuestionStep;
  onSkip: () => void;
  showSkip: boolean;
}) {
  const filledCount = STEP_PROGRESS[step];
  const segAnims = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    for (let i = 0; i < 4; i++) {
      Animated.timing(segAnims[i], {
        toValue: i < filledCount ? 1 : 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [filledCount]);

  const label = STEP_LABEL[step];

  return (
    <View style={styles.progressOuter}>
      <View style={styles.progressBarRow}>
        {[0, 1, 2, 3].map(i => (
          <Animated.View
            key={i}
            style={[
              styles.progressSegment,
              {
                backgroundColor: segAnims[i].interpolate({
                  inputRange: [0, 1],
                  outputRange: [PROGRESS_INACTIVE, GOLD],
                }),
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.progressMeta}>
        {label ? (
          <Text style={styles.stepLabel}>{label}</Text>
        ) : (
          <View />
        )}
        {showSkip && (
          <Pressable
            onPress={onSkip}
            hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
          >
            <Text style={styles.skipText}>skip</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

// ─── Typing Dots ──────────────────────────────────────────────────────────────
function TypingDot({ delay }: { delay: number }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(scale, { toValue: 1.3, duration: 150, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.0, duration: 150, useNativeDriver: true }),
        Animated.delay(Math.max(0, 450 - delay)),
      ])
    ).start();
  }, []);

  return <Animated.View style={[styles.typingDot, { transform: [{ scale }] }]} />;
}

// ─── Coach Message Bubble ─────────────────────────────────────────────────────
function CoachMessage({ text, showAvatar }: { text: string; showAvatar: boolean }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slideX = useRef(new Animated.Value(-10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slideX, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[styles.coachRow, { opacity: fade, transform: [{ translateX: slideX }] }]}
      accessibilityLiveRegion="polite"
      accessibilityLabel={`Coach L says: ${text}`}
    >
      {showAvatar ? (
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>L</Text>
          </View>
        </View>
      ) : (
        <View style={styles.avatarSpacer} />
      )}
      <View style={styles.coachBubble}>
        <Text style={styles.coachBubbleText}>{text}</Text>
      </View>
    </Animated.View>
  );
}

// ─── User Message Bubble ──────────────────────────────────────────────────────
function UserMessage({ text }: { text: string }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slideX = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slideX, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.userRow, { opacity: fade, transform: [{ translateX: slideX }] }]}>
      <View style={styles.userBubble}>
        <Text style={styles.userBubbleText}>{text}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Typing Indicator ─────────────────────────────────────────────────────────
function TypingIndicator() {
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View style={[styles.coachRow, { opacity: fade }]}>
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>L</Text>
        </View>
      </View>
      <View style={styles.coachBubble}>
        <View style={styles.typingRow}>
          <TypingDot delay={0} />
          <TypingDot delay={100} />
          <TypingDot delay={200} />
        </View>
      </View>
    </Animated.View>
  );
}

// ─── Name Input ───────────────────────────────────────────────────────────────
function NameInput({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [value, setValue] = useState('');
  const fade = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(12)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(slideY, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start(() => {
        inputRef.current?.focus();
      });
    }, 300);
  }, []);

  const handleFocus = () => {
    Animated.timing(glowAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    Animated.timing(glowAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    Keyboard.dismiss();
    onSubmit(trimmed);
  };

  const canSend = value.trim().length > 0;

  const glowShadowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] });
  const glowElevation = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 8] });
  const glowTranslateY = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -1] });

  return (
    <Animated.View style={{ opacity: fade, transform: [{ translateY: slideY }] }}>
      <Animated.View
        style={[
          styles.nameInputContainer,
          {
            shadowOpacity: glowShadowOpacity,
            elevation: glowElevation,
            transform: [{ translateY: glowTranslateY }],
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          style={styles.nameInput}
          placeholder="Your name..."
          placeholderTextColor="#555555"
          value={value}
          onChangeText={setValue}
          onSubmitEditing={handleSend}
          onFocus={handleFocus}
          onBlur={handleBlur}
          returnKeyType="send"
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={30}
          accessibilityLabel="Enter your name"
        />
        <Animated.View style={{ opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) }}>
          <Pressable
            onPress={handleSend}
            disabled={!canSend}
            style={[styles.nameSendBtn, canSend && styles.nameSendBtnActive]}
            accessibilityRole="button"
            accessibilityLabel="Send name"
          >
            <Text style={[styles.nameSendIcon, canSend && styles.nameSendIconActive]}>→</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

// ─── Response Button ──────────────────────────────────────────────────────────
function ResponseButton({
  label,
  onPress,
  animDelay,
  disabled,
}: {
  label: string;
  onPress: () => void;
  animDelay: number;
  disabled: boolean;
}) {
  const enterFade = useRef(new Animated.Value(0)).current;
  const enterSlide = useRef(new Animated.Value(14)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;
  const [tapped, setTapped] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(enterFade, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(enterSlide, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
    }, animDelay);
  }, []);

  const handlePress = () => {
    if (disabled || tapped) return;
    setTapped(true);

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    Animated.sequence([
      Animated.timing(scale, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1.0, duration: 100, useNativeDriver: true }),
    ]).start();

    Animated.timing(bgAnim, { toValue: 1, duration: 150, useNativeDriver: false }).start();

    setTimeout(onPress, 300);
  };

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['transparent', GOLD],
  });
  const textColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [TEXT_PRIMARY, '#0D0D0D'],
  });

  return (
    <Animated.View style={{ opacity: enterFade, transform: [{ translateX: enterSlide }, { scale }] }}>
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={{ minHeight: 44 }}
      >
        <Animated.View style={[styles.responseButton, { backgroundColor: bgColor }]}>
          <Animated.Text style={[styles.responseButtonText, { color: textColor }]}>
            {label}
          </Animated.Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Response Options Panel ───────────────────────────────────────────────────
function ResponsePanel({
  options,
  onSelect,
  disabled,
}: {
  options: { value: string; label: string }[];
  onSelect: (value: string, label: string) => void;
  disabled: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const otherFades = useRef(options.map(() => new Animated.Value(1))).current;

  const handleSelect = (value: string, label: string, index: number) => {
    if (selected || disabled) return;
    setSelected(value);

    options.forEach((_, i) => {
      if (i !== index) {
        Animated.timing(otherFades[i], {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    });

    onSelect(value, label);
  };

  return (
    <View style={styles.responsePanel}>
      {options.map((opt, i) => (
        <Animated.View key={opt.value} style={{ opacity: otherFades[i] }}>
          <ResponseButton
            label={opt.label}
            onPress={() => handleSelect(opt.value, opt.label, i)}
            animDelay={i * 100}
            disabled={!!selected || disabled}
          />
        </Animated.View>
      ))}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useUser();

  const [questionStep, setQuestionStep] = useState<QuestionStep>('intro');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [activeOptions, setActiveOptions] = useState<QuestionStep | null>(null);
  const [optionsDisabled, setOptionsDisabled] = useState(false);

  const [userName, setUserName] = useState<string>('');
  const [consistency, setConsistency] = useState<TrainingConsistencyType | null>(null);
  const [duration, setDuration] = useState<SessionDurationType | null>(null);
  const [equipment, setEquipment] = useState<EquipmentLevelType | null>(null);
  const [goal, setGoal] = useState<PrimaryGoalType | null>(null);

  const scrollRef = useRef<ScrollView>(null);
  const screenFade = useRef(new Animated.Value(0)).current;
  const contentFade = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  const topPad = Platform.OS === 'web' ? 20 : Math.max(insets.top + 12, 70);
  const botPad = Platform.OS === 'web' ? 24 : Math.max(insets.bottom, 16);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    Animated.timing(screenFade, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
    runIntro();
  }, []);

  const delay = useCallback((ms: number) => new Promise<void>(r => setTimeout(r, ms)), []);

  const fadeContent = useCallback((onClear: () => void): Promise<void> => {
    return new Promise(resolve => {
      if (reduceMotion) { onClear(); resolve(); return; }
      Animated.timing(contentFade, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
        onClear();
        scrollRef.current?.scrollToEnd({ animated: false });
        Animated.timing(contentFade, { toValue: 1, duration: 220, useNativeDriver: true }).start(() => resolve());
      });
    });
  }, [reduceMotion, contentFade]);

  const addCoachMessage = useCallback((text: string, typingDuration = 900): Promise<void> => {
    return new Promise(resolve => {
      if (reduceMotion) {
        setMessages(prev => [...prev, { id: mkId(), role: 'coach', text }]);
        setTimeout(() => { scrollRef.current?.scrollToEnd({ animated: false }); resolve(); }, 50);
        return;
      }
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, { id: mkId(), role: 'coach', text }]);
        setTimeout(() => { scrollRef.current?.scrollToEnd({ animated: true }); resolve(); }, 240);
      }, typingDuration);
    });
  }, [reduceMotion]);

  const addUserMessage = useCallback((text: string) => {
    setMessages(prev => [...prev, { id: mkId(), role: 'user', text }]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, []);

  async function runIntro() {
    await addCoachMessage("Hey — I'm Coach L, your guide inside the arena.", 700);
    await addCoachMessage("Before we get into it — what should I call you?", 600);
    await delay(380);
    setQuestionStep('name');
    setShowNameInput(true);
  }

  async function handleNameSubmit(name: string) {
    setShowNameInput(false);
    setUserName(name);
    addUserMessage(name);

    await addCoachMessage(
      `Good to meet you, ${name}. To build a plan that actually fits your life, I just need to ask a few quick questions. Takes about 30 seconds.`,
      800
    );
    await addCoachMessage("Where are you at right now with training consistency?", 600);
    await delay(420);
    setQuestionStep('q1');
    setActiveOptions('q1');
  }

  async function handleConsistencySelect(value: string, label: string) {
    setOptionsDisabled(true);
    setConsistency(value as TrainingConsistencyType);
    addUserMessage(label);

    await delay(300);
    setActiveOptions(null);
    await addCoachMessage(CONSISTENCY_REPLIES[value as TrainingConsistencyType], 700);
    await fadeContent(() => setMessages([]));
    await addCoachMessage("How much time can you realistically give me per session?", 500);
    await delay(420);
    setQuestionStep('q2');
    setActiveOptions('q2');
    setOptionsDisabled(false);
  }

  async function handleDurationSelect(value: string, label: string) {
    setOptionsDisabled(true);
    setDuration(value as SessionDurationType);
    addUserMessage(label);

    await delay(300);
    setActiveOptions(null);
    await addCoachMessage(DURATION_REPLIES[value as SessionDurationType], 700);
    await fadeContent(() => setMessages([]));
    await addCoachMessage("What equipment do you have access to?", 500);
    await delay(420);
    setQuestionStep('q3');
    setActiveOptions('q3');
    setOptionsDisabled(false);
  }

  async function handleEquipmentSelect(value: string, label: string) {
    setOptionsDisabled(true);
    setEquipment(value as EquipmentLevelType);
    addUserMessage(label);

    await delay(300);
    setActiveOptions(null);
    await addCoachMessage(EQUIPMENT_REPLIES[value as EquipmentLevelType], 700);
    await fadeContent(() => setMessages([]));
    await addCoachMessage("Last one — what's your main focus right now?", 500);
    await delay(420);
    setQuestionStep('q4');
    setActiveOptions('q4');
    setOptionsDisabled(false);
  }

  async function handleGoalSelect(value: string, label: string) {
    setOptionsDisabled(true);
    setGoal(value as PrimaryGoalType);
    addUserMessage(label);

    const resolvedConsistency = consistency ?? 'some_weeks';
    const resolvedDuration = duration ?? '20-30';
    const resolvedEquipment = equipment ?? 'bodyweight';
    const resolvedGoal = value as PrimaryGoalType;
    const name = userName;

    await delay(300);
    setActiveOptions(null);
    await addCoachMessage(GOAL_REPLIES[resolvedGoal], 700);

    const writingMsg = name
      ? `I'm just writing up your plan now, ${name}...`
      : "I'm just writing up your plan now...";
    await addCoachMessage(writingMsg, 1200);

    const finalMsg = name
      ? `We're locked in, ${name}. Your arena is ready.`
      : "We're locked in. Your arena is ready.";
    await addCoachMessage(finalMsg, 1000);

    setQuestionStep('done');

    const level = mapTrainingConsistencyToLevel(resolvedConsistency);
    const mappedGoal = mapPrimaryGoalToGoal(resolvedGoal);
    const mappedEquipment = mapEquipmentLevelToEquipment(resolvedEquipment);

    await saveProfile({
      level,
      goal: mappedGoal,
      equipment: mappedEquipment,
      onboardingComplete: true,
      name: name || undefined,
      trainingConsistency: resolvedConsistency,
      sessionDuration: resolvedDuration,
      equipmentLevel: resolvedEquipment,
      primaryGoal: resolvedGoal,
      onboardingCompletedAt: Date.now(),
      onboardingSkipped: false,
    });

    await delay(1500);
    router.replace('/home');
  }

  function handleSkip() {
    setShowNameInput(false);
    setActiveOptions(null);
    setOptionsDisabled(true);
    setQuestionStep('done');

    saveProfile({
      level: 'intermediate',
      goal: 'hybrid',
      equipment: ['bodyweight'],
      onboardingComplete: true,
      trainingConsistency: 'some_weeks',
      sessionDuration: '20-30',
      equipmentLevel: 'bodyweight',
      primaryGoal: 'wellness',
      onboardingCompletedAt: Date.now(),
      onboardingSkipped: true,
    }).then(() => {
      router.replace('/home');
    });
  }

  const messagesWithMeta = messages.map((msg, i) => {
    const showAvatar =
      msg.role === 'coach' &&
      (i === 0 || messages[i - 1].role !== 'coach');
    return { msg, showAvatar };
  });

  const currentOptions =
    activeOptions === 'q1' ? CONSISTENCY_OPTIONS :
    activeOptions === 'q2' ? DURATION_OPTIONS :
    activeOptions === 'q3' ? EQUIPMENT_OPTIONS :
    activeOptions === 'q4' ? GOAL_OPTIONS : null;

  const handleSelect =
    activeOptions === 'q1' ? handleConsistencySelect :
    activeOptions === 'q2' ? handleDurationSelect :
    activeOptions === 'q3' ? handleEquipmentSelect :
    activeOptions === 'q4' ? handleGoalSelect : null;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <Animated.View style={[styles.container, { paddingTop: topPad, opacity: screenFade }]}>
        <SegmentedProgressBar
          step={questionStep}
          onSkip={handleSkip}
          showSkip={questionStep !== 'done'}
        />

        <Animated.View style={{ flex: 1, opacity: contentFade }}>
          <ScrollView
            ref={scrollRef}
            style={styles.scrollView}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: botPad + 140 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {messagesWithMeta.map(({ msg, showAvatar }) =>
              msg.role === 'coach' ? (
                <CoachMessage key={msg.id} text={msg.text} showAvatar={showAvatar} />
              ) : (
                <UserMessage key={msg.id} text={msg.text} />
              )
            )}

            {isTyping && <TypingIndicator />}
          </ScrollView>

          {showNameInput && !isTyping && (
            <NameInput onSubmit={handleNameSubmit} />
          )}

          {currentOptions && handleSelect && !isTyping && !showNameInput && (
            <ResponsePanel
              key={activeOptions}
              options={currentOptions}
              onSelect={handleSelect}
              disabled={optionsDisabled}
            />
          )}

          <View style={{ height: botPad }} />
        </Animated.View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },

  // ── Progress ───────────────────────────────────────────────────────────────
  progressOuter: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 2,
  },
  progressBarRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 28,
  },
  stepLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: TEXT_SECONDARY,
  },
  skipText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#555555',
    letterSpacing: 0.3,
  },

  // ── Chat ───────────────────────────────────────────────────────────────────
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },

  coachRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    maxWidth: '75%',
    alignSelf: 'flex-start',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarSpacer: {
    width: 40,
    flexShrink: 0,
  },
  avatarText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    color: '#0D0D0D',
  },

  coachBubble: {
    backgroundColor: COACH_BUBBLE_BG,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexShrink: 1,
  },
  coachBubbleText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: TEXT_PRIMARY,
    lineHeight: 24,
  },

  userRow: {
    alignSelf: 'flex-end',
    maxWidth: '70%',
  },
  userBubble: {
    backgroundColor: USER_BUBBLE_BG,
    borderRadius: 16,
    borderTopRightRadius: 4,
    borderWidth: 1,
    borderColor: GOLD,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  userBubbleText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 16,
    color: TEXT_PRIMARY,
    lineHeight: 24,
  },

  // ── Typing ─────────────────────────────────────────────────────────────────
  typingRow: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    paddingVertical: 4,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: GOLD,
  },

  // ── Name Input ─────────────────────────────────────────────────────────────
  nameInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#2A2A2A',
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingVertical: 4,
    gap: 8,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
  },
  nameInput: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: TEXT_PRIMARY,
    paddingVertical: 10,
    minHeight: 44,
    outlineStyle: 'none',
  },
  nameSendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameSendBtnActive: {
    backgroundColor: GOLD,
  },
  nameSendIcon: {
    fontSize: 18,
    color: 'transparent',
    fontFamily: 'Inter_500Medium',
  },
  nameSendIconActive: {
    color: '#0D0D0D',
  },

  // ── Response Options ───────────────────────────────────────────────────────
  responsePanel: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
    backgroundColor: BG,
  },
  responseButton: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: GOLD,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  responseButtonText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: TEXT_PRIMARY,
    textAlign: 'center',
  },
});
