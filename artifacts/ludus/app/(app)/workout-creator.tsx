import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import {
  useCreateWorkoutSet,
  useGetWorkoutSet,
  useUpdateWorkoutSet,
  getListWorkoutSetsQueryKey,
  getGetWorkoutSetQueryKey,
  type WorkoutSetFormat,
  type WorkoutSetOutcome,
  type WorkoutSetScope,
  type LevelType,
  type ExerciseLibraryItem,
} from '@workspace/api-client-react';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, getTopPad, getBotPad } from '@/constants/spacing';
import GoldButton from '@/components/GoldButton';
import { useUser } from '@/context/UserContext';
import { useSubscription } from '@/hooks/useSubscription';
import { useExerciseLibrary } from '@/hooks/useExerciseLibrary';

type FormatOpt = { value: WorkoutSetFormat; label: string; sub: string; pro: boolean };

// Tabata is the only fully-implemented format in v1; all others appear in the
// picker locked behind Pro so users see the future surface area without being
// able to author broken sets.
const FORMATS: FormatOpt[] = [
  { value: 'tabata', label: 'Tabata', sub: '8 rounds · 20s/10s · 4 min', pro: false },
  { value: 'monsters', label: 'Monsters / Chippers', sub: 'Long descending sets', pro: true },
  { value: 'pyramids', label: 'Pyramids', sub: 'Build up then down', pro: true },
  { value: 'amrap', label: 'AMRAPs / Rounders', sub: 'As many rounds as possible', pro: true },
  { value: 'circuits', label: 'Circuits', sub: 'Station-based loops', pro: true },
  { value: 'pattern_runs', label: 'Pattern Runs', sub: 'Movement combos', pro: true },
  { value: 'emom', label: 'EMOMs / Jammers', sub: 'Every minute on the minute', pro: true },
  { value: 'vines', label: 'Vines / Ladders', sub: 'Stepwise rep climbs', pro: true },
  { value: 'game', label: 'Game', sub: 'Gamified work blocks', pro: true },
  { value: 'partner', label: 'Partner', sub: 'Two-person sets', pro: true },
  { value: 'competition', label: 'Competition', sub: 'Score-based', pro: true },
];

const OUTCOMES: { value: WorkoutSetOutcome; label: string }[] = [
  { value: 'strength', label: 'STRENGTH' },
  { value: 'cardio', label: 'CARDIO' },
  { value: 'hybrid', label: 'HYBRID' },
];

const LEVELS: { value: LevelType; label: string }[] = [
  { value: 'beginner', label: 'BEGINNER' },
  { value: 'intermediate', label: 'INTERMEDIATE' },
  { value: 'advanced', label: 'ADVANCED' },
];

type RoundDraft = {
  exerciseId: string;
  exercise: ExerciseLibraryItem | null;
  cues: string[];
  regressions: string[];
  alternatives: string[];
};

export default function WorkoutCreatorScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; scope?: string }>();
  const editId = typeof params.id === 'string' ? params.id : undefined;
  const initialScope: WorkoutSetScope =
    params.scope === 'coach' ? 'coach' : 'member';

  const { profile } = useUser();
  const subscription = useSubscription();
  const isCoach = profile?.role === 'coach';
  const isPaid = subscription.isPaid;

  const qc = useQueryClient();
  const existing = useGetWorkoutSet(editId ?? '', {
    query: {
      enabled: !!editId,
      queryKey: getGetWorkoutSetQueryKey(editId ?? ''),
    },
  });
  const create = useCreateWorkoutSet();
  const update = useUpdateWorkoutSet();
  const { exercises: exerciseLib, isLoading: exLoading } = useExerciseLibrary();

  const [name, setName] = useState('');
  const [format, setFormat] = useState<WorkoutSetFormat>('tabata');
  const [outcome, setOutcome] = useState<WorkoutSetOutcome>('hybrid');
  const [level, setLevel] = useState<LevelType>('intermediate');
  const [scope, setScope] = useState<WorkoutSetScope>(initialScope);
  const [published, setPublished] = useState(false);
  const [rounds, setRounds] = useState<RoundDraft[]>(() =>
    Array.from({ length: 8 }, () => emptyRound()),
  );
  const [pickerForRound, setPickerForRound] = useState<number | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState<'all' | 'strength' | 'cardio' | 'hybrid'>('all');
  const [pickerDifficulty, setPickerDifficulty] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const [saving, setSaving] = useState(false);
  const [showPro, setShowPro] = useState<FormatOpt | null>(null);

  // Hydrate from server when editing.
  useEffect(() => {
    if (!editId || !existing.data) return;
    const d = existing.data;
    setName(d.name);
    setFormat(d.format);
    setOutcome(d.outcome);
    setLevel(d.level);
    setScope(d.scope);
    setPublished(d.published);
    const draftRounds = Array.from({ length: Math.max(8, d.rounds.length) }, (_, i) => {
      const r = d.rounds.find((x) => x.roundNumber === i + 1);
      if (!r) return emptyRound();
      return {
        exerciseId: r.exerciseId,
        exercise: r.exercise,
        cues: r.cues ?? [],
        regressions: r.regressions ?? [],
        alternatives: r.alternatives ?? [],
      };
    });
    setRounds(draftRounds.slice(0, 8));
  }, [editId, existing.data]);

  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

  const filledRoundCount = rounds.filter((r) => r.exerciseId).length;
  // Tabata in v1 is exactly 8 rounds — every round must have an exercise.
  const isTabata = format === 'tabata';
  const allRoundsFilled = isTabata
    ? filledRoundCount === 8
    : filledRoundCount > 0;
  const canSave = name.trim().length > 0 && allRoundsFilled && !saving;

  const onPickFormat = (opt: FormatOpt) => {
    if (opt.pro) {
      setShowPro(opt);
      return;
    }
    setFormat(opt.value);
  };

  const onPickExercise = (idx: number, ex: ExerciseLibraryItem) => {
    setRounds((rs) => {
      const next = rs.slice();
      next[idx] = { ...next[idx], exerciseId: ex.id, exercise: ex };
      return next;
    });
    setPickerForRound(null);
  };

  const updateRound = (idx: number, patch: Partial<RoundDraft>) => {
    setRounds((rs) => {
      const next = rs.slice();
      next[idx] = { ...next[idx], ...patch };
      return next;
    });
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const payload = {
        scope,
        name: name.trim(),
        outcome,
        level,
        format,
        published: scope === 'coach' ? published : false,
        rounds: rounds
          .map((r, i) => ({ ...r, roundNumber: i + 1 }))
          .filter((r) => r.exerciseId)
          .map((r) => ({
            roundNumber: r.roundNumber,
            exerciseId: r.exerciseId,
            cues: isCoach ? r.cues : [],
            regressions: isCoach ? r.regressions : [],
            alternatives: isCoach ? r.alternatives : [],
          })),
      };
      if (editId) {
        await update.mutateAsync({ id: editId, data: payload });
      } else {
        await create.mutateAsync({ data: payload });
      }
      await qc.invalidateQueries({ queryKey: getListWorkoutSetsQueryKey() });
      router.back();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not save the set.';
      // Surface server gating errors in plain language.
      let body = msg;
      if (/format_locked_pro/.test(msg)) body = 'That format is Pro-only. Pick Tabata or upgrade.';
      else if (/coach_only/.test(msg)) body = 'Coach scope is reserved for verified coaches.';
      else if (/publish_requires_coach/.test(msg)) body = 'Only coaches can publish a Set.';
      else if (/tabata_requires_8_rounds/.test(msg)) body = 'Tabata Sets need an exercise in all 8 rounds.';
      Alert.alert('Could not save', body);
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="arrow-left" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>{editId ? 'EDIT SET' : 'NEW SET'}</Text>
        <View style={{ width: 38 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 120 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Format picker */}
          <Text style={styles.section}>FORMAT</Text>
          <Text style={styles.helper}>
            Tabata is included on free. The other 10 Ludus formats unlock with Pro.
          </Text>
          <View style={styles.formatGrid}>
            {FORMATS.map((opt) => {
              const selected = opt.value === format;
              const locked = opt.pro;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onPickFormat(opt)}
                  style={({ pressed }) => [
                    styles.formatCard,
                    selected && styles.formatCardSel,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={styles.formatTop}>
                    <Text style={[styles.formatLabel, selected && { color: Colors.gold }]}>
                      {opt.label.toUpperCase()}
                    </Text>
                    {locked && <Feather name="lock" size={12} color={Colors.muted} />}
                  </View>
                  <Text style={styles.formatSub}>{opt.sub}</Text>
                  {locked && <Text style={styles.proBadge}>PRO</Text>}
                </Pressable>
              );
            })}
          </View>

          {/* Name */}
          <Text style={styles.section}>NAME</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Crawl Fury"
            placeholderTextColor={Colors.muted}
            style={styles.input}
            maxLength={80}
          />

          {/* Outcome + level */}
          <Text style={styles.section}>OUTCOME</Text>
          <View style={styles.chipRow}>
            {OUTCOMES.map((o) => (
              <Pressable
                key={o.value}
                onPress={() => setOutcome(o.value)}
                style={[styles.chip, outcome === o.value && styles.chipSel]}
              >
                <Text style={[styles.chipText, outcome === o.value && styles.chipTextSel]}>
                  {o.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.section}>LEVEL</Text>
          <View style={styles.chipRow}>
            {LEVELS.map((o) => (
              <Pressable
                key={o.value}
                onPress={() => setLevel(o.value)}
                style={[styles.chip, level === o.value && styles.chipSel]}
              >
                <Text style={[styles.chipText, level === o.value && styles.chipTextSel]}>
                  {o.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Coach-only: scope + publish toggles */}
          {isCoach && (
            <>
              <Text style={styles.section}>SCOPE</Text>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => setScope('member')}
                  style={[styles.chip, scope === 'member' && styles.chipSel]}
                >
                  <Text style={[styles.chipText, scope === 'member' && styles.chipTextSel]}>
                    PERSONAL
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setScope('coach')}
                  style={[styles.chip, scope === 'coach' && styles.chipSel]}
                >
                  <Text style={[styles.chipText, scope === 'coach' && styles.chipTextSel]}>
                    COACH'S CORNER
                  </Text>
                </Pressable>
              </View>

              {scope === 'coach' && (
                <View style={styles.publishRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.publishLabel}>PUBLISH</Text>
                    <Text style={styles.publishSub}>
                      Visible to all members in Browse Coach Sets.
                    </Text>
                  </View>
                  <Switch
                    value={published}
                    onValueChange={setPublished}
                    trackColor={{ false: Colors.glass.whiteBorder, true: Colors.gold }}
                    thumbColor={Colors.white}
                  />
                </View>
              )}
            </>
          )}

          {/* Rounds */}
          <Text style={styles.section}>
            {format === 'tabata' ? 'ROUNDS · 8 × 20s WORK / 10s REST' : 'ROUNDS'}
          </Text>
          <Text style={styles.helper}>
            Pick one exercise per round.{isCoach ? ' Add cues, regressions, alternatives below each round.' : ''}
          </Text>

          {rounds.map((r, idx) => (
            <RoundEditor
              key={idx}
              index={idx}
              draft={r}
              isCoach={!!isCoach}
              onPickExercise={() => setPickerForRound(idx)}
              onUpdate={(patch) => updateRound(idx, patch)}
            />
          ))}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: botPad }]}>
          <GoldButton
            label={
              saving
                ? 'SAVING…'
                : editId
                ? `UPDATE SET (${filledRoundCount}/${isTabata ? 8 : filledRoundCount} ROUNDS)`
                : `SAVE SET (${filledRoundCount}/${isTabata ? 8 : filledRoundCount} ROUNDS)`
            }
            onPress={onSave}
            disabled={!canSave}
            loading={saving}
            variant="primary"
          />
          {isTabata && filledRoundCount < 8 && (
            <Text style={styles.footerHelper}>
              Pick an exercise for all 8 Tabata rounds to save.
            </Text>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Exercise picker modal */}
      <Modal
        visible={pickerForRound != null}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerForRound(null)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>PICK EXERCISE</Text>
              <Pressable onPress={() => setPickerForRound(null)} hitSlop={12}>
                <Feather name="x" size={22} color={Colors.white} />
              </Pressable>
            </View>

            <TextInput
              value={pickerSearch}
              onChangeText={setPickerSearch}
              placeholder="Search by name or equipment"
              placeholderTextColor={Colors.muted}
              style={styles.searchInput}
              autoCorrect={false}
              autoCapitalize="none"
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {(['all', 'strength', 'cardio', 'hybrid'] as const).map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setPickerCategory(c)}
                  style={[styles.filterChip, pickerCategory === c && styles.filterChipSel]}
                >
                  <Text
                    style={[styles.filterChipText, pickerCategory === c && styles.filterChipTextSel]}
                  >
                    {c.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
              <View style={styles.filterDivider} />
              {(['all', 1, 2, 3, 4, 5] as const).map((d) => (
                <Pressable
                  key={`d-${d}`}
                  onPress={() => setPickerDifficulty(d)}
                  style={[styles.filterChip, pickerDifficulty === d && styles.filterChipSel]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      pickerDifficulty === d && styles.filterChipTextSel,
                    ]}
                  >
                    {d === 'all' ? 'ANY DIFF' : `DIFF ${d}`}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {exLoading ? (
              <ActivityIndicator color={Colors.gold} />
            ) : (
              <ScrollView contentContainerStyle={{ gap: 6, paddingBottom: 16 }}>
                {(() => {
                  const q = pickerSearch.trim().toLowerCase();
                  const filtered = exerciseLib.filter((ex) => {
                    if (pickerCategory !== 'all' && ex.category !== pickerCategory) return false;
                    if (pickerDifficulty !== 'all' && ex.difficulty !== pickerDifficulty) return false;
                    if (!q) return true;
                    if (ex.name.toLowerCase().includes(q)) return true;
                    if ((ex.equipment ?? []).some((e) => e.toLowerCase().includes(q))) return true;
                    if ((ex.clubbaTags ?? []).some((t) => t.toLowerCase().includes(q))) return true;
                    return false;
                  });
                  if (filtered.length === 0) {
                    return (
                      <Text style={styles.emptyExerciseText}>
                        No exercises match those filters.
                      </Text>
                    );
                  }
                  return filtered.map((ex) => (
                    <Pressable
                      key={ex.id}
                      style={({ pressed }) => [styles.exRow, pressed && { opacity: 0.6 }]}
                      onPress={() => pickerForRound != null && onPickExercise(pickerForRound, ex)}
                    >
                      <Text style={styles.exRowName} numberOfLines={1}>{ex.name}</Text>
                      <Text style={styles.exRowMeta}>
                        {ex.category.toUpperCase()} · DIFF {ex.difficulty}
                        {(ex.equipment ?? []).length > 0
                          ? ` · ${(ex.equipment ?? []).slice(0, 2).join(', ').toUpperCase()}`
                          : ''}
                      </Text>
                    </Pressable>
                  ));
                })()}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Pro upsell modal */}
      <Modal
        visible={!!showPro}
        animationType="fade"
        transparent
        onRequestClose={() => setShowPro(null)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.proCard}>
            <Feather name="lock" size={28} color={Colors.gold} />
            <Text style={styles.proTitle}>{showPro?.label.toUpperCase()}</Text>
            <Text style={styles.proBody}>
              {showPro?.sub}{'\n\n'}
              The other Ludus formats unlock with Pro. Free includes Tabata.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Pressable
                style={styles.proSecondary}
                onPress={() => setShowPro(null)}
              >
                <Text style={styles.proSecondaryText}>NOT NOW</Text>
              </Pressable>
              <Pressable
                style={styles.proPrimary}
                onPress={() => {
                  setShowPro(null);
                  router.push('/trial' as never);
                }}
              >
                <Text style={styles.proPrimaryText}>
                  {isPaid ? 'COMING SOON' : 'START FREE TRIAL'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function emptyRound(): RoundDraft {
  return { exerciseId: '', exercise: null, cues: [], regressions: [], alternatives: [] };
}

function RoundEditor({
  index,
  draft,
  isCoach,
  onPickExercise,
  onUpdate,
}: {
  index: number;
  draft: RoundDraft;
  isCoach: boolean;
  onPickExercise: () => void;
  onUpdate: (patch: Partial<RoundDraft>) => void;
}) {
  const [showCoach, setShowCoach] = useState(false);

  const cuesText = useMemo(() => draft.cues.join('\n'), [draft.cues]);
  const regsText = useMemo(() => draft.regressions.join('\n'), [draft.regressions]);
  const altsText = useMemo(() => draft.alternatives.join('\n'), [draft.alternatives]);

  return (
    <View style={rstyles.card}>
      <Pressable style={rstyles.row} onPress={onPickExercise}>
        <Text style={rstyles.roundLabel}>R{index + 1}</Text>
        <View style={{ flex: 1 }}>
          <Text style={rstyles.exName} numberOfLines={1}>
            {draft.exercise?.name ?? 'Tap to pick exercise'}
          </Text>
          {draft.exercise && (
            <Text style={rstyles.exMeta}>
              {draft.exercise.category.toUpperCase()} · DIFF {draft.exercise.difficulty}
            </Text>
          )}
        </View>
        <Feather name="chevron-right" size={18} color={Colors.muted} />
      </Pressable>

      {isCoach && draft.exercise && (
        <Pressable
          onPress={() => setShowCoach((v) => !v)}
          style={rstyles.coachToggle}
        >
          <Feather
            name={showCoach ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={Colors.gold}
          />
          <Text style={rstyles.coachToggleText}>
            {showCoach ? 'HIDE COACH NOTES' : 'COACH NOTES (CUES, REGRESSIONS, ALTS)'}
          </Text>
        </Pressable>
      )}

      {isCoach && draft.exercise && showCoach && (
        <View style={rstyles.coachBlock}>
          <Text style={rstyles.coachLabel}>CUES (one per line)</Text>
          <TextInput
            value={cuesText}
            onChangeText={(t) =>
              onUpdate({ cues: t.split('\n').map((s) => s.trim()).filter(Boolean) })
            }
            multiline
            style={rstyles.coachInput}
            placeholder="Brace your core&#10;Drive heels"
            placeholderTextColor={Colors.muted}
          />
          <Text style={rstyles.coachLabel}>REGRESSIONS</Text>
          <TextInput
            value={regsText}
            onChangeText={(t) =>
              onUpdate({ regressions: t.split('\n').map((s) => s.trim()).filter(Boolean) })
            }
            multiline
            style={rstyles.coachInput}
            placeholder="Knees down&#10;Half range"
            placeholderTextColor={Colors.muted}
          />
          <Text style={rstyles.coachLabel}>ALTERNATIVES</Text>
          <TextInput
            value={altsText}
            onChangeText={(t) =>
              onUpdate({ alternatives: t.split('\n').map((s) => s.trim()).filter(Boolean) })
            }
            multiline
            style={rstyles.coachInput}
            placeholder="Push-up&#10;Bench press"
            placeholderTextColor={Colors.muted}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.arenaBlack },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: H_PAD,
    paddingBottom: 12,
  },
  iconBtn: { padding: 8 },
  headerTitle: { ...Typography.heading, color: Colors.white, fontSize: 18 },
  scroll: { paddingHorizontal: H_PAD, gap: 8 },
  section: {
    ...Typography.label,
    color: Colors.gold,
    letterSpacing: 1.6,
    marginTop: 18,
    marginBottom: 4,
  },
  helper: { ...Typography.bodyDetail, color: Colors.muted, marginBottom: 8 },
  input: {
    ...Typography.bodyDetail,
    color: Colors.white,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.glass.baseFill,
  },
  formatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  formatCard: {
    width: '48%',
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    borderRadius: CARD_RADIUS,
    padding: 12,
    backgroundColor: Colors.glass.baseFill,
    gap: 4,
    position: 'relative',
  },
  formatCardSel: { borderColor: Colors.gold, backgroundColor: Colors.gold_dim2 },
  formatTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  formatLabel: { ...Typography.label, color: Colors.white, letterSpacing: 1.2 },
  formatSub: { ...Typography.bodyDetail, color: Colors.muted, fontSize: 11 },
  proBadge: {
    ...Typography.label,
    color: Colors.gold,
    fontSize: 9,
    letterSpacing: 1.4,
    position: 'absolute',
    top: 8,
    right: 28,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    backgroundColor: Colors.glass.baseFill,
  },
  chipSel: { borderColor: Colors.gold, backgroundColor: Colors.gold_dim2 },
  chipText: { ...Typography.label, color: Colors.white, letterSpacing: 1.2 },
  chipTextSel: { color: Colors.gold },
  publishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.gold_border,
    backgroundColor: Colors.glass.baseFill,
    marginTop: 8,
  },
  publishLabel: { ...Typography.label, color: Colors.gold, letterSpacing: 1.4 },
  publishSub: { ...Typography.bodyDetail, color: Colors.muted, marginTop: 2 },
  footer: {
    paddingHorizontal: H_PAD,
    paddingTop: 8,
    backgroundColor: Colors.arenaBlack,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  footerHelper: {
    ...Typography.bodyDetail,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 6,
  },
  modalRoot: { flex: 1, backgroundColor: Colors.glass.overlay, justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: H_PAD,
    paddingTop: 14,
    paddingBottom: 24,
    maxHeight: '80%',
    gap: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: { ...Typography.heading, color: Colors.white, fontSize: 16 },
  searchInput: {
    ...Typography.bodyDetail,
    color: Colors.white,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.arenaBlack,
    marginBottom: 8,
  },
  filterRow: { flexDirection: 'row', gap: 6, paddingBottom: 10, alignItems: 'center' },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    backgroundColor: Colors.glass.baseFill,
  },
  filterChipSel: { borderColor: Colors.gold, backgroundColor: Colors.gold_dim2 },
  filterChipText: { ...Typography.label, color: Colors.muted, fontSize: 10, letterSpacing: 1.1 },
  filterChipTextSel: { color: Colors.gold },
  filterDivider: { width: 1, height: 16, backgroundColor: Colors.glass.whiteBorder, marginHorizontal: 4 },
  emptyExerciseText: {
    ...Typography.bodyDetail,
    color: Colors.muted,
    textAlign: 'center',
    paddingVertical: 24,
  },
  exRow: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    backgroundColor: Colors.glass.baseFill,
  },
  exRowName: { ...Typography.bodyDetail, color: Colors.white },
  exRowMeta: { ...Typography.label, color: Colors.muted, marginTop: 2 },
  proCard: {
    backgroundColor: Colors.surface,
    margin: H_PAD,
    padding: 20,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.gold_border,
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    maxWidth: 420,
  },
  proTitle: { ...Typography.heading, color: Colors.gold, letterSpacing: 1.6 },
  proBody: { ...Typography.bodyDetail, color: Colors.glass.whiteSoft, textAlign: 'center' },
  proSecondary: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
  },
  proSecondaryText: { ...Typography.label, color: Colors.white, letterSpacing: 1.4 },
  proPrimary: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: Colors.gold,
  },
  proPrimaryText: { ...Typography.label, color: Colors.arenaBlack, letterSpacing: 1.4 },
});

const rstyles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    borderRadius: CARD_RADIUS,
    backgroundColor: Colors.glass.baseFill,
    padding: 12,
    gap: 8,
    marginBottom: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  roundLabel: {
    ...Typography.label,
    color: Colors.gold,
    letterSpacing: 1,
    width: 32,
  },
  exName: { ...Typography.bodyDetail, color: Colors.white },
  exMeta: { ...Typography.label, color: Colors.muted, marginTop: 2 },
  coachToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  coachToggleText: { ...Typography.label, color: Colors.gold, fontSize: 11, letterSpacing: 1.2 },
  coachBlock: { gap: 6 },
  coachLabel: { ...Typography.label, color: Colors.muted, marginTop: 4 },
  coachInput: {
    ...Typography.bodyDetail,
    color: Colors.white,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    borderRadius: 8,
    padding: 10,
    minHeight: 60,
    backgroundColor: Colors.arenaBlack,
    textAlignVertical: 'top',
  },
});
