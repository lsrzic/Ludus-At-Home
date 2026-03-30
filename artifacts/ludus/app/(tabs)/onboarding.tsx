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
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_SECONDARY = '#8E8E93';
const PROGRESS_INACTIVE = '#3A3A3C';

type QuestionStep = 'intro' | 'name' | 'q1' | 'q2' | 'q3' | 'q4' | 'done';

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
  intro: 0, name: 0, q1: 1, q2: 2, q3: 3, q4: 4, done: 4,
};

const STEP_LABEL: Partial<Record<QuestionStep, string>> = {
  q1: '1 of 4', q2: '2 of 4', q3: '3 of 4', q4: '4 of 4',
};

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

// ─── Glow Orb ─────────────────────────────────────────────────────────────────
function GlowOrb({ isTyping }: { isTyping: boolean }) {
  const pulse = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.7)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (isTyping) {
      animRef.current = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(pulse, { toValue: 1.25, duration: 550, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 1, duration: 550, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(pulse, { toValue: 1, duration: 550, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0.55, duration: 550, useNativeDriver: true }),
          ]),
        ])
      );
      animRef.current.start();
    } else {
      animRef.current?.stop();
      Animated.parallel([
        Animated.timing(pulse, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.7, duration: 250, useNativeDriver: true }),
      ]).start();
    }
    return () => { animRef.current?.stop(); };
  }, [isTyping]);

  return (
    <Animated.View
      style={[
        styles.glowOrb,
        { transform: [{ scale: pulse }], opacity },
      ]}
    />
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

// ─── Option Pill ──────────────────────────────────────────────────────────────
function OptionPill({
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

  const bg = bgAnim.interpolate({ inputRange: [0, 1], outputRange: ['#2A2A2A', GOLD] });
  const textClr = bgAnim.interpolate({ inputRange: [0, 1], outputRange: [TEXT_PRIMARY, '#0D0D0D'] });

  return (
    <Animated.View
      style={[
        styles.optionPillWrap,
        { opacity: enterFade, transform: [{ translateX: enterSlide }, { scale }] },
      ]}
    >
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Animated.View style={[styles.optionPill, { backgroundColor: bg }]}>
          <Animated.Text style={[styles.optionPillText, { color: textClr }]}>
            {label}
          </Animated.Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Option Panel ─────────────────────────────────────────────────────────────
function OptionPanel({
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
        Animated.timing(otherFades[i], { toValue: 0, duration: 200, useNativeDriver: true }).start();
      }
    });

    onSelect(value, label);
  };

  return (
    <View style={styles.optionPanel}>
      {options.map((opt, i) => (
        <Animated.View key={opt.value} style={{ opacity: otherFades[i], alignSelf: 'flex-end' }}>
          <OptionPill
            label={opt.label}
            onPress={() => handleSelect(opt.value, opt.label, i)}
            animDelay={i * 60}
            disabled={!!selected || disabled}
          />
        </Animated.View>
      ))}
    </View>
  );
}

// ─── Full Screen Question ─────────────────────────────────────────────────────
function FullScreenQuestion({
  coachLines,
  previousAnswer,
  isTyping,
  options,
  onSelect,
  questionKey,
  showNameInput,
  onNameSubmit,
  optionsDisabled,
  botPad,
}: {
  coachLines: string[];
  previousAnswer: string | null;
  isTyping: boolean;
  options: { value: string; label: string }[] | null;
  onSelect: ((value: string, label: string) => void) | null;
  questionKey: string | null;
  showNameInput: boolean;
  onNameSubmit: (name: string) => void;
  optionsDisabled: boolean;
  botPad: number;
}) {
  return (
    <>
      {/* Header: orb (left) + previous answer pill (right) */}
      <View style={styles.coachHeader}>
        <GlowOrb isTyping={isTyping} />
        {previousAnswer ? (
          <View style={styles.prevAnswerPill}>
            <Text style={styles.prevAnswerText} numberOfLines={1}>{previousAnswer}</Text>
          </View>
        ) : <View />}
      </View>

      {/* Large coach typography */}
      <View style={styles.textArea}>
        {coachLines.map((line, i) => (
          <Text
            key={i}
            style={[
              styles.coachText,
              i === coachLines.length - 1 && coachLines.length > 1 && styles.coachTextQuestion,
            ]}
          >
            {line}
          </Text>
        ))}
      </View>

      {/* Bottom: name input or option pills */}
      <View style={[styles.bottomArea, { paddingBottom: botPad + 12 }]}>
        {showNameInput && !isTyping && (
          <NameInput onSubmit={onNameSubmit} />
        )}
        {options && onSelect && !isTyping && !showNameInput && (
          <OptionPanel
            key={questionKey ?? 'options'}
            options={options}
            onSelect={onSelect}
            disabled={optionsDisabled}
          />
        )}
      </View>
    </>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useUser();

  const [questionStep, setQuestionStep] = useState<QuestionStep>('intro');
  const [screenLines, setScreenLines] = useState<string[]>([]);
  const [prevAnswer, setPrevAnswer] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [activeOptions, setActiveOptions] = useState<QuestionStep | null>(null);
  const [optionsDisabled, setOptionsDisabled] = useState(false);

  const [userName, setUserName] = useState('');
  const [consistency, setConsistency] = useState<TrainingConsistencyType | null>(null);
  const [duration, setDuration] = useState<SessionDurationType | null>(null);
  const [equipment, setEquipment] = useState<EquipmentLevelType | null>(null);

  const screenFade = useRef(new Animated.Value(0)).current;
  const contentFade = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : Math.max(insets.top + 16, 80);
  const botPad = Platform.OS === 'web' ? 24 : Math.max(insets.bottom, 16);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    Animated.timing(screenFade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    runIntro();
  }, []);

  const delay = useCallback((ms: number) => new Promise<void>(r => setTimeout(r, ms)), []);

  const addScreenMessage = useCallback((text: string, typingDuration = 900): Promise<void> => {
    return new Promise(resolve => {
      if (reduceMotion) {
        setScreenLines(prev => [...prev, text]);
        setTimeout(resolve, 50);
        return;
      }
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setScreenLines(prev => [...prev, text]);
        setTimeout(resolve, 200);
      }, typingDuration);
    });
  }, [reduceMotion]);

  const transitionScreen = useCallback((onClear: () => void): Promise<void> => {
    return new Promise(resolve => {
      if (reduceMotion) {
        setScreenLines([]);
        onClear();
        resolve();
        return;
      }
      Animated.timing(contentFade, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
        setScreenLines([]);
        onClear();
        Animated.timing(contentFade, { toValue: 1, duration: 220, useNativeDriver: true }).start(() => resolve());
      });
    });
  }, [reduceMotion, contentFade]);

  async function runIntro() {
    await addScreenMessage("Hey — I'm Coach Joe, your guide inside the arena.", 700);
    await addScreenMessage("Before we get into it — what should I call you?", 600);
    await delay(380);
    setQuestionStep('name');
    setShowNameInput(true);
  }

  async function handleNameSubmit(name: string) {
    setShowNameInput(false);
    setUserName(name);

    await transitionScreen(() => setPrevAnswer(name));

    await addScreenMessage(
      `Good to meet you, ${name}. To build a plan that actually fits your life, I just need a few quick questions. Takes about 30 seconds.`,
      800
    );
    await addScreenMessage('Where are you at right now with training consistency?', 600);
    await delay(420);
    setQuestionStep('q1');
    setActiveOptions('q1');
  }

  async function handleConsistencySelect(value: string, label: string) {
    setOptionsDisabled(true);
    setConsistency(value as TrainingConsistencyType);

    await delay(300);
    setActiveOptions(null);
    await addScreenMessage(CONSISTENCY_REPLIES[value as TrainingConsistencyType], 700);

    await transitionScreen(() => setPrevAnswer(label));

    await addScreenMessage('How much time can you realistically give me per session?', 500);
    await delay(420);
    setQuestionStep('q2');
    setActiveOptions('q2');
    setOptionsDisabled(false);
  }

  async function handleDurationSelect(value: string, label: string) {
    setOptionsDisabled(true);
    setDuration(value as SessionDurationType);

    await delay(300);
    setActiveOptions(null);
    await addScreenMessage(DURATION_REPLIES[value as SessionDurationType], 700);

    await transitionScreen(() => setPrevAnswer(label));

    await addScreenMessage('What equipment do you have access to?', 500);
    await delay(420);
    setQuestionStep('q3');
    setActiveOptions('q3');
    setOptionsDisabled(false);
  }

  async function handleEquipmentSelect(value: string, label: string) {
    setOptionsDisabled(true);
    setEquipment(value as EquipmentLevelType);

    await delay(300);
    setActiveOptions(null);
    await addScreenMessage(EQUIPMENT_REPLIES[value as EquipmentLevelType], 700);

    await transitionScreen(() => setPrevAnswer(label));

    await addScreenMessage("Last one — what's your main focus right now?", 500);
    await delay(420);
    setQuestionStep('q4');
    setActiveOptions('q4');
    setOptionsDisabled(false);
  }

  async function handleGoalSelect(value: string, label: string) {
    setOptionsDisabled(true);

    const resolvedConsistency = consistency ?? 'some_weeks';
    const resolvedDuration = duration ?? '20-30';
    const resolvedEquipment = equipment ?? 'bodyweight';
    const resolvedGoal = value as PrimaryGoalType;
    const name = userName;

    await delay(300);
    setActiveOptions(null);
    await addScreenMessage(GOAL_REPLIES[resolvedGoal], 700);

    await transitionScreen(() => setPrevAnswer(label));

    const writingMsg = name ? `Writing up your plan now, ${name}...` : 'Writing up your plan now...';
    await addScreenMessage(writingMsg, 1200);

    const finalMsg = name ? `We're locked in, ${name}. Your arena is ready.` : "We're locked in. Your arena is ready.";
    await addScreenMessage(finalMsg, 1000);

    setQuestionStep('done');

    await saveProfile({
      level: mapTrainingConsistencyToLevel(resolvedConsistency),
      goal: mapPrimaryGoalToGoal(resolvedGoal),
      equipment: mapEquipmentLevelToEquipment(resolvedEquipment),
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
    }).then(() => router.replace('/home'));
  }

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

        <Animated.View style={[styles.contentArea, { opacity: contentFade }]}>
          <FullScreenQuestion
            coachLines={screenLines}
            previousAnswer={prevAnswer}
            isTyping={isTyping}
            options={currentOptions}
            onSelect={handleSelect}
            questionKey={activeOptions}
            showNameInput={showNameInput}
            onNameSubmit={handleNameSubmit}
            optionsDisabled={optionsDisabled}
            botPad={botPad}
          />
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

  // ── Content area ───────────────────────────────────────────────────────────
  contentArea: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 16,
  },

  // ── Coach header row ───────────────────────────────────────────────────────
  coachHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  glowOrb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: GOLD,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
  prevAnswerPill: {
    backgroundColor: '#2A2A2A',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    maxWidth: 180,
  },
  prevAnswerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: TEXT_SECONDARY,
  },

  // ── Large coach text ───────────────────────────────────────────────────────
  textArea: {
    flex: 1,
    gap: 20,
  },
  coachText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 28,
    color: TEXT_PRIMARY,
    lineHeight: 38,
    letterSpacing: -0.3,
  },
  coachTextQuestion: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 26,
    color: TEXT_PRIMARY,
    lineHeight: 36,
    marginTop: 4,
  },

  // ── Bottom area ────────────────────────────────────────────────────────────
  bottomArea: {
    paddingTop: 16,
  },

  // ── Name Input ─────────────────────────────────────────────────────────────
  nameInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
    outlineStyle: 'none' as 'solid',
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

  // ── Option Pills ────────────────────────────────────────────────────────────
  optionPanel: {
    gap: 12,
    alignItems: 'flex-end',
  },
  optionPillWrap: {
    alignSelf: 'flex-end',
  },
  optionPill: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  optionPillText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: TEXT_PRIMARY,
    textAlign: 'center',
  },
});
