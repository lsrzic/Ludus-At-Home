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
import { H_PAD, Radius, TAG_RADIUS, Spacing, getTopPad, getBotPad } from '@/constants/spacing';
import GoldButton from '@/components/GoldButton';
import { HairlineGroup, HairlineRow, PinnedCTA, SectionHeader } from '@/components/layout/Layout';
import { GOAL_LABEL, LEVEL_LABEL, EQUIPMENT_LABEL } from '@/lib/labels';
import {
  EquipmentLevelType,
  PrimaryGoalType,
  TrainingConsistencyType,
  mapEquipmentLevelToEquipment,
  mapPrimaryGoalToGoal,
  mapTrainingConsistencyToLevel,
  useUser,
} from '@/context/UserContext';

const GOAL_OPTIONS: { value: PrimaryGoalType; label: string }[] = (
  ['strength', 'fat_loss', 'endurance', 'wellness'] as PrimaryGoalType[]
).map(v => ({ value: v, label: GOAL_LABEL[v] }));

const LEVEL_OPTIONS: { value: TrainingConsistencyType; label: string }[] = (
  ['starting', 'some_weeks', 'consistent'] as TrainingConsistencyType[]
).map(v => ({ value: v, label: LEVEL_LABEL[v] }));

const EQUIPMENT_OPTIONS: { value: EquipmentLevelType; label: string }[] = (
  ['bodyweight', 'basic', 'full_gym'] as EquipmentLevelType[]
).map(v => ({ value: v, label: EQUIPMENT_LABEL[v] }));

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useUser();

  const [name, setName] = useState(profile?.name ?? '');
  const [goal, setGoal] = useState<PrimaryGoalType>(profile?.primaryGoal ?? 'strength');
  const [level, setLevel] = useState<TrainingConsistencyType>(profile?.trainingConsistency ?? 'some_weeks');
  const [equipment, setEquipment] = useState<EquipmentLevelType>(profile?.equipmentLevel ?? 'basic');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom, { offset: 16, min: 24 });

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
          <Text style={styles.headerTitle}>Edit profile</Text>
          <View style={{ width: 22 }} />
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Name</Text>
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

        <View style={styles.group}>
          <SectionHeader label="GOAL" />
          <HairlineGroup>
            {GOAL_OPTIONS.map((opt, i, arr) => (
              <HairlineRow
                key={opt.value}
                label={opt.label}
                onPress={() => setGoal(opt.value)}
                isLast={i === arr.length - 1}
                rightContent={goal === opt.value ? <Feather name="check" size={16} color={Colors.accent} /> : undefined}
              />
            ))}
          </HairlineGroup>
        </View>

        <View style={styles.group}>
          <SectionHeader label="FITNESS LEVEL" />
          <HairlineGroup>
            {LEVEL_OPTIONS.map((opt, i, arr) => (
              <HairlineRow
                key={opt.value}
                label={opt.label}
                onPress={() => setLevel(opt.value)}
                isLast={i === arr.length - 1}
                rightContent={level === opt.value ? <Feather name="check" size={16} color={Colors.accent} /> : undefined}
              />
            ))}
          </HairlineGroup>
        </View>

        <View style={styles.group}>
          <SectionHeader label="EQUIPMENT" />
          <HairlineGroup>
            {EQUIPMENT_OPTIONS.map((opt, i, arr) => (
              <HairlineRow
                key={opt.value}
                label={opt.label}
                onPress={() => setEquipment(opt.value)}
                isLast={i === arr.length - 1}
                rightContent={equipment === opt.value ? <Feather name="check" size={16} color={Colors.accent} /> : undefined}
              />
            ))}
          </HairlineGroup>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>

      <PinnedCTA bottomInset={botPad}>
        <GoldButton
          label={saving ? 'Saving…' : 'Save changes'}
          variant="primary"
          onPress={handleSave}
          loading={saving}
          disabled={!dirty || saving}
        />
      </PinnedCTA>
    </KeyboardAvoidingView>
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
  headerTitle: { ...Typography.label, color: Colors.white },
  iconBtn: { padding: 4 },

  field: { gap: 8 },
  fieldLabel: { ...Typography.label, color: Colors.muted },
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

  group: { gap: 6 },

  errorText: { color: Colors.danger, fontSize: 13 },
});
