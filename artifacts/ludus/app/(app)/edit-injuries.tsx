import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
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
import { H_PAD, Radius, TAG_RADIUS, getTopPad, getBotPad } from '@/constants/spacing';
import GoldButton from '@/components/GoldButton';
import { InjuryAreaType, useUser } from '@/context/UserContext';

const INJURY_OPTIONS: { value: InjuryAreaType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'knee', label: 'Knee' },
  { value: 'lower_back', label: 'Lower back' },
  { value: 'shoulder', label: 'Shoulder' },
  { value: 'neck', label: 'Neck' },
  { value: 'hip', label: 'Hip' },
  { value: 'wrist_elbow', label: 'Wrist / elbow' },
  { value: 'ankle_foot', label: 'Ankle / foot' },
];

function arraysEqualAsSets(a: InjuryAreaType[], b: InjuryAreaType[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  for (const v of b) if (!setA.has(v)) return false;
  return true;
}

function showCoachToast(message: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(message);
    return;
  }
  Alert.alert('Coach Joe', message);
}

export default function EditInjuriesScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useUser();

  const initialInjuries = useMemo<InjuryAreaType[]>(() => {
    const raw = profile?.injuries;
    if (!raw || raw.length === 0) return ['none'];
    return raw;
  }, [profile?.injuries]);

  const [selected, setSelected] = useState<Set<InjuryAreaType>>(
    () => new Set(initialInjuries),
  );
  const [notes, setNotes] = useState<string>(profile?.injuryNotes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If the profile arrives after this screen mounts (cold open from a deep
  // link, slow network, etc.), sync the form once so the user doesn't edit a
  // stale default and accidentally overwrite their real selections.
  const hydratedRef = useRef<boolean>(profile != null);
  useEffect(() => {
    if (hydratedRef.current || !profile) return;
    hydratedRef.current = true;
    const raw = profile.injuries;
    const next: InjuryAreaType[] = !raw || raw.length === 0 ? ['none'] : raw;
    setSelected(new Set(next));
    setNotes(profile.injuryNotes ?? '');
  }, [profile]);

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom, { offset: 16, min: 24 });

  const toggleOption = (value: InjuryAreaType) => {
    if (saving) return;
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(value)) {
        next.delete(value);
        // Selecting nothing falls back to "None" so the picker is never empty.
        if (next.size === 0) next.add('none');
        return next;
      }
      // "None" is mutually exclusive with everything else.
      if (value === 'none') return new Set<InjuryAreaType>(['none']);
      next.delete('none');
      next.add(value);
      return next;
    });
  };

  const noneSelected = selected.has('none');
  const showNotes = selected.size > 0 && !noneSelected;

  const currentValues = Array.from(selected);
  const trimmedNotes = notes.trim();
  const initialNotes = (profile?.injuryNotes ?? '').trim();
  const dirty =
    !arraysEqualAsSets(currentValues, initialInjuries) ||
    (showNotes && trimmedNotes !== initialNotes) ||
    (!showNotes && initialNotes !== '');

  const handleSave = async () => {
    if (!dirty || saving) return;
    setError(null);
    setSaving(true);
    try {
      const normalized = noneSelected ? (['none'] as InjuryAreaType[]) : currentValues;
      const nextNotes = noneSelected ? null : trimmedNotes ? trimmedNotes : null;
      await updateProfile({
        injuries: normalized,
        injuryNotes: nextNotes,
      });
      const ack = noneSelected
        ? "Clean slate. We'll push hard."
        : "Got it. I'll work around that and keep you moving safe.";
      showCoachToast(ack);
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
          <Text style={styles.headerTitle}>Injuries</Text>
          <View style={{ width: 22 }} />
        </View>

        <Text style={styles.intro}>
          Update anything I should plan around. Pick all that apply.
        </Text>

        <View style={styles.optionList}>
          {INJURY_OPTIONS.map(opt => (
            <PillOption
              key={opt.value}
              label={opt.label}
              selected={selected.has(opt.value)}
              onPress={() => toggleOption(opt.value)}
              disabled={saving}
            />
          ))}
        </View>

        {showNotes && (
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Notes (optional)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Anything else I should know?"
              placeholderTextColor={Colors.muted}
              value={notes}
              onChangeText={setNotes}
              multiline
              maxLength={500}
              editable={!saving}
              accessibilityLabel="Injury notes (optional)"
            />
          </View>
        )}

        {error && <Text style={styles.errorText}>{error}</Text>}

        <View style={{ marginTop: 8 }}>
          <GoldButton
            label={saving ? 'Saving…' : 'Save changes'}
            variant="primary"
            onPress={handleSave}
            loading={saving}
            disabled={!dirty || saving}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function PillOption({
  label,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.pill,
        selected && styles.pillSelected,
        pressed && !disabled && { opacity: 0.85 },
        disabled && { opacity: 0.6 },
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{label}</Text>
      {selected && <Feather name="check" size={16} color={Colors.accent} />}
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
  headerTitle: { ...Typography.label, color: Colors.white },
  iconBtn: { padding: 4 },

  intro: { ...Typography.bodySm, color: Colors.muted },

  optionList: { gap: 8 },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: TAG_RADIUS,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentDim,
  },
  pillText: { ...Typography.bodySm, color: Colors.white },
  pillTextSelected: { color: Colors.accent },

  field: { gap: 8 },
  fieldLabel: { ...Typography.label, color: Colors.muted },
  notesInput: {
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.white,
    fontSize: 16,
    minHeight: 96,
    textAlignVertical: 'top',
  },

  errorText: { color: Colors.danger, fontSize: 13 },
});
