import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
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
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, BTN_H, BTN_RADIUS_PILL, CARD_RADIUS, Radius, TAG_RADIUS } from '@/constants/spacing';
import {
  EquipmentLevelType,
  PrimaryGoalType,
  TrainingConsistencyType,
  mapEquipmentLevelToEquipment,
  mapPrimaryGoalToGoal,
  mapTrainingConsistencyToLevel,
  useUser,
} from '@/context/UserContext';

const GOAL_OPTIONS: { value: PrimaryGoalType; label: string }[] = [
  { value: 'strength', label: 'Get stronger' },
  { value: 'fat_loss', label: 'Burn fat / lean out' },
  { value: 'endurance', label: 'Build endurance' },
  { value: 'wellness', label: 'Feel better overall' },
];

const LEVEL_OPTIONS: { value: TrainingConsistencyType; label: string }[] = [
  { value: 'starting', label: 'Starting from scratch' },
  { value: 'some_weeks', label: 'I train some weeks' },
  { value: 'consistent', label: "I'm consistent" },
];

const EQUIPMENT_OPTIONS: { value: EquipmentLevelType; label: string }[] = [
  { value: 'bodyweight', label: 'Just my body' },
  { value: 'basic', label: 'Basic gear (bands, DBs)' },
  { value: 'full_gym', label: 'Full home gym' },
];

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useUser();

  const [name, setName] = useState(profile?.name ?? '');
  const [goal, setGoal] = useState<PrimaryGoalType>(profile?.primaryGoal ?? 'strength');
  const [level, setLevel] = useState<TrainingConsistencyType>(profile?.trainingConsistency ?? 'some_weeks');
  const [equipment, setEquipment] = useState<EquipmentLevelType>(profile?.equipmentLevel ?? 'basic');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topPad = Platform.OS === 'web' ? 60 : insets.top + 8;
  const botPad = Platform.OS === 'web' ? 24 : Math.max(insets.bottom + 16, 24);

  const dirty =
    (name.trim() !== (profile?.name ?? '')) ||
    goal !== profile?.primaryGoal ||
    level !== profile?.trainingConsistency ||
    equipment !== profile?.equipmentLevel;

  const handleSave = async () => {
    if (!dirty || saving) return;
    setError(null);
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim() || undefined,
        primaryGoal: goal,
        trainingConsistency: level,
        equipmentLevel: equipment,
        // Derived values stay consistent with the onboarding flow.
        goal: mapPrimaryGoalToGoal(goal),
        level: mapTrainingConsistencyToLevel(level),
        equipment: mapEquipmentLevelToEquipment(equipment),
      });
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save changes');
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: botPad }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
          >
            <Feather name="arrow-left" size={22} color={Colors.white} />
          </Pressable>
          <Text style={styles.headerTitle}>EDIT PROFILE</Text>
          <View style={{ width: 22 }} />
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>NAME</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={Colors.muted}
            autoCapitalize="words"
            maxLength={30}
          />
        </View>

        <Group label="GOAL">
          {GOAL_OPTIONS.map(opt => (
            <PillOption
              key={opt.value}
              label={opt.label}
              selected={goal === opt.value}
              onPress={() => setGoal(opt.value)}
            />
          ))}
        </Group>

        <Group label="FITNESS LEVEL">
          {LEVEL_OPTIONS.map(opt => (
            <PillOption
              key={opt.value}
              label={opt.label}
              selected={level === opt.value}
              onPress={() => setLevel(opt.value)}
            />
          ))}
        </Group>

        <Group label="EQUIPMENT">
          {EQUIPMENT_OPTIONS.map(opt => (
            <PillOption
              key={opt.value}
              label={opt.label}
              selected={equipment === opt.value}
              onPress={() => setEquipment(opt.value)}
            />
          ))}
        </Group>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <Pressable
          onPress={handleSave}
          disabled={!dirty || saving}
          style={({ pressed }) => [
            styles.primaryBtn,
            (!dirty || saving) && styles.primaryBtnDisabled,
            pressed && dirty && !saving && { opacity: 0.85 },
          ]}
        >
          <Text style={styles.primaryBtnText}>{saving ? 'SAVING…' : 'SAVE CHANGES'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.optionList}>{children}</View>
    </View>
  );
}

function PillOption({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        selected && styles.pillSelected,
        pressed && { opacity: 0.85 },
      ]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{label}</Text>
      {selected && <Feather name="check" size={16} color={Colors.crimson} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.arenaBlack },
  scroll: { paddingHorizontal: H_PAD, gap: 22 },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { ...Typography.sectionTitle, color: Colors.white },
  iconBtn: { padding: 4 },

  field: { gap: 8 },
  fieldLabel: { ...Typography.label, color: Colors.muted, textTransform: 'uppercase' },
  input: {
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.white,
    fontSize: 16,
  },

  group: { gap: 10 },
  optionList: { gap: 8 },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: TAG_RADIUS,
    borderWidth: 1,
    borderColor: Colors.glass.whiteMid,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillSelected: {
    borderColor: Colors.crimsonStrong,
    backgroundColor: Colors.crimson_dim,
  },
  pillText: { ...Typography.pillText, color: Colors.white },
  pillTextSelected: { color: Colors.crimson },

  errorText: { color: Colors.danger, fontSize: 13 },

  primaryBtn: {
    height: BTN_H,
    backgroundColor: Colors.white,
    borderRadius: BTN_RADIUS_PILL,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryBtnDisabled: { opacity: 0.4 },
  primaryBtnText: { ...Typography.buttonLabel, color: Colors.arenaBlack, textTransform: 'uppercase' },
});
