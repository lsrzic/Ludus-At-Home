import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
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
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, Radius } from '@/constants/spacing';
import { useUser } from '@/context/UserContext';
import { useSubscription } from '@/hooks/useSubscription';
import { useExerciseLibrary } from '@/hooks/useExerciseLibrary';
import {
  useCreateExercise,
  useUpdateExercise,
  useDeleteExercise,
  type ExerciseLibraryItem,
  type ExerciseInput,
} from '@workspace/api-client-react';

const CLUBBA_TAGS = ['crawl', 'lower', 'upper', 'back', 'burpees', 'abs'] as const;
type ClubbaTag = (typeof CLUBBA_TAGS)[number];

const TAG_LABEL: Record<ClubbaTag, string> = {
  crawl: 'Crawl',
  lower: 'Lower',
  upper: 'Upper',
  back: 'Back',
  burpees: 'Burpees',
  abs: 'Abs',
};

const EQUIPMENT = ['bodyweight', 'dumbbells', 'kettlebell', 'bands', 'pullupbar', 'box', 'jumprope'] as const;
type Equipment = (typeof EQUIPMENT)[number];

const CATEGORIES = ['cardio', 'strength', 'hybrid'] as const;
type Category = (typeof CATEGORIES)[number];

const PATTERNS = ['push', 'pull', 'squat', 'hinge', 'core', 'carry', 'locomotion', 'jump', 'full_body'] as const;
type Pattern = (typeof PATTERNS)[number];

export default function ExerciseManagerScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const subscription = useSubscription();
  const isCoach = profile?.role === 'coach';

  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<ClubbaTag | null>(null);
  const [equipFilter, setEquipFilter] = useState<Equipment | null>(null);
  const [diffFilter, setDiffFilter] = useState<1 | 2 | 3 | null>(null);
  const [catFilter, setCatFilter] = useState<Category | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ExerciseLibraryItem | 'new' | null>(null);

  const { exercises, isLoading, isError, isOffline, refetch } = useExerciseLibrary({
    ...(tagFilter ? { clubba: tagFilter } : {}),
    ...(equipFilter ? { equipment: equipFilter } : {}),
    ...(diffFilter ? { difficulty: diffFilter } : {}),
    ...(catFilter ? { category: catFilter } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
  });

  const grouped = useMemo(() => {
    const buckets: Record<string, ExerciseLibraryItem[]> = { cardio: [], strength: [], hybrid: [] };
    for (const e of exercises) {
      (buckets[e.category] ?? (buckets[e.category] = [])).push(e);
    }
    return buckets;
  }, [exercises]);

  const topPad = Platform.OS === 'web' ? 60 : insets.top + 8;
  const botPad = Platform.OS === 'web' ? 24 : Math.max(insets.bottom + 16, 24);

  if (!subscription.isPaid && !subscription.isLoading) {
    return (
      <View style={styles.root}>
        <Header title="EXERCISE MANAGER" onBack={() => router.back()} insetTop={topPad} />
        <View style={styles.upsell}>
          <Feather name="lock" size={28} color={Colors.gold} />
          <Text style={styles.upsellTitle}>PRO FEATURE</Text>
          <Text style={styles.upsellBody}>
            The Exercise Manager lets you browse the full Ludus catalog with CLUBBA tags, cues, and
            scaling options — and build your own exercises. Start your trial to unlock it.
          </Text>
          <Pressable
            onPress={() => router.push('/trial' as never)}
            style={({ pressed }) => [styles.upsellBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.upsellBtnText}>START FREE TRIAL</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Header
        title="EXERCISE MANAGER"
        onBack={() => router.back()}
        insetTop={topPad}
        rightIcon="plus"
        onRight={() => setEditing('new')}
      />

      <View style={styles.searchRow}>
        <Feather name="search" size={16} color={Colors.muted} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name…"
          placeholderTextColor={Colors.muted}
          autoCorrect={false}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagBar} contentContainerStyle={styles.tagBarContent}>
        <FilterChip label="All Tags" active={tagFilter === null} onPress={() => setTagFilter(null)} />
        {CLUBBA_TAGS.map((t) => (
          <FilterChip key={t} label={TAG_LABEL[t]} active={tagFilter === t} onPress={() => setTagFilter(tagFilter === t ? null : t)} />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagBar} contentContainerStyle={styles.tagBarContent}>
        {CATEGORIES.map((c) => (
          <FilterChip key={c} label={c} active={catFilter === c} onPress={() => setCatFilter(catFilter === c ? null : c)} />
        ))}
        <View style={styles.divCol} />
        {([1, 2, 3] as const).map((d) => (
          <FilterChip key={d} label={`L${d}`} active={diffFilter === d} onPress={() => setDiffFilter(diffFilter === d ? null : d)} />
        ))}
        <View style={styles.divCol} />
        {EQUIPMENT.map((e) => (
          <FilterChip key={e} label={e} active={equipFilter === e} onPress={() => setEquipFilter(equipFilter === e ? null : e)} />
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: botPad }]} showsVerticalScrollIndicator={false}>
        {isCoach && (
          <View style={styles.coachBadge}>
            <Feather name="award" size={14} color={Colors.gold} />
            <Text style={styles.coachBadgeText}>COACH VIEW · cues, regressions & alternatives editable</Text>
          </View>
        )}

        {isLoading && exercises.length === 0 && (
          <View style={styles.loadingRow}><ActivityIndicator color={Colors.muted} /></View>
        )}
        {isError && (
          <Pressable onPress={() => refetch().catch(() => {})} style={styles.errorBox}>
            <Text style={styles.errorText}>Couldn't reach the catalog. Tap to retry.</Text>
          </Pressable>
        )}
        {isOffline && <Text style={styles.offlineNote}>Showing offline catalog.</Text>}

        {(['cardio', 'strength', 'hybrid'] as const).map((cat) => {
          const list = grouped[cat] ?? [];
          if (list.length === 0) return null;
          return (
            <View key={cat} style={styles.section}>
              <Text style={styles.sectionLabel}>{cat.toUpperCase()} · {list.length}</Text>
              <View style={styles.card}>
                {list.map((ex, idx) => (
                  <ExerciseRow
                    key={ex.id}
                    ex={ex}
                    expanded={expandedId === ex.id}
                    onToggle={() => setExpandedId((cur) => (cur === ex.id ? null : ex.id))}
                    isCoach={isCoach}
                    last={idx === list.length - 1}
                    onEdit={() => setEditing(ex)}
                    onClone={() => setEditing({ ...ex, id: '', isSystem: false, canEdit: true, name: `${ex.name} (copy)` })}
                  />
                ))}
              </View>
            </View>
          );
        })}

        {!isLoading && exercises.length === 0 && (
          <Text style={styles.emptyText}>No exercises match your filters.</Text>
        )}
      </ScrollView>

      <ExerciseEditor
        visible={editing !== null}
        initial={editing}
        isCoach={isCoach}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); refetch().catch(() => {}); }}
      />
    </View>
  );
}

function Header({
  title, onBack, insetTop, rightIcon, onRight,
}: { title: string; onBack: () => void; insetTop: number; rightIcon?: React.ComponentProps<typeof Feather>['name']; onRight?: () => void }) {
  return (
    <View style={[styles.headerRow, { paddingTop: insetTop }]}>
      <Pressable onPress={onBack} style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]} hitSlop={12}>
        <Feather name="arrow-left" size={22} color={Colors.white} />
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
      {rightIcon ? (
        <Pressable onPress={onRight} style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.5 : 1 }]} hitSlop={12}>
          <Feather name={rightIcon} size={22} color={Colors.gold} />
        </Pressable>
      ) : (
        <View style={{ width: 22 }} />
      )}
    </View>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && { opacity: 0.7 }]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label.toUpperCase()}</Text>
    </Pressable>
  );
}

function ExerciseRow({
  ex, expanded, onToggle, isCoach, last, onEdit, onClone,
}: {
  ex: ExerciseLibraryItem;
  expanded: boolean;
  onToggle: () => void;
  isCoach: boolean;
  last: boolean;
  onEdit: () => void;
  onClone: () => void;
}) {
  return (
    <View>
      <Pressable onPress={onToggle} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowName}>{ex.name}</Text>
          <Text style={styles.rowMeta}>
            {`L${ex.difficulty} · ${ex.equipment.join(', ')}`}
            {ex.clubbaTags.length > 0 ? ` · ${ex.clubbaTags.map((t) => TAG_LABEL[t as ClubbaTag] ?? t).join(' / ')}` : ''}
          </Text>
        </View>
        {!ex.isSystem && ex.canEdit && (
          <View style={styles.ownTag}><Text style={styles.ownTagText}>MINE</Text></View>
        )}
        <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.muted} />
      </Pressable>

      {expanded && (
        <View style={styles.detail}>
          <DetailLine label="REPS · Beginner" value={ex.reps.beginner} />
          <DetailLine label="REPS · Intermediate" value={ex.reps.intermediate} />
          <DetailLine label="REPS · Advanced" value={ex.reps.advanced} />
          {ex.scaler && <DetailLine label="SCALER" value={ex.scaler} />}

          {isCoach && ex.cues.length > 0 && <DetailBlock label="COACH CUES" items={ex.cues} accent />}
          {isCoach && ex.regressions.length > 0 && <DetailBlock label="REGRESSIONS" items={ex.regressions} accent />}
          {ex.alternatives.length > 0 && <DetailBlock label="ALTERNATIVES" items={ex.alternatives} />}

          {ex.isSystem ? (
            <View style={styles.actionRow}>
              <Text style={styles.readOnlyNote}>System exercise — read-only.</Text>
              <Pressable style={styles.actionBtn} onPress={onClone}>
                <Feather name="copy" size={14} color={Colors.gold} />
                <Text style={styles.actionBtnText}>CLONE TO MINE</Text>
              </Pressable>
            </View>
          ) : ex.canEdit ? (
            <View style={styles.actionRow}>
              <Pressable style={styles.actionBtn} onPress={onEdit}>
                <Feather name="edit-2" size={14} color={Colors.gold} />
                <Text style={styles.actionBtnText}>EDIT</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      )}

      {!last && <View style={styles.divider} />}
    </View>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailLine}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function DetailBlock({ label, items, accent }: { label: string; items: string[]; accent?: boolean }) {
  return (
    <View style={styles.detailBlock}>
      <Text style={[styles.detailLabel, accent && { color: Colors.gold }]}>{label}</Text>
      {items.map((it, i) => (
        <Text key={`${label}-${i}`} style={styles.detailBullet}>• {it}</Text>
      ))}
    </View>
  );
}

// ─── Editor modal ─────────────────────────────────────────────────────────

function ExerciseEditor({
  visible, initial, isCoach, onClose, onSaved,
}: {
  visible: boolean;
  initial: ExerciseLibraryItem | 'new' | null;
  isCoach: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isNew = initial === 'new' || (initial && initial.id === '');
  const existing = initial && initial !== 'new' && initial.id ? initial : null;
  const isReadOnly = !!existing?.isSystem;

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('strength');
  const [pattern, setPattern] = useState<Pattern>('full_body');
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  const [isCompound, setIsCompound] = useState(false);
  const [equipment, setEquipment] = useState<Equipment[]>(['bodyweight']);
  const [tags, setTags] = useState<ClubbaTag[]>([]);
  const [repsB, setRepsB] = useState('10 reps');
  const [repsI, setRepsI] = useState('15 reps');
  const [repsA, setRepsA] = useState('20 reps');
  const [scaler, setScaler] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [cues, setCues] = useState('');
  const [regressions, setRegressions] = useState('');
  const [alternatives, setAlternatives] = useState('');

  const create = useCreateExercise();
  const update = useUpdateExercise();
  const del = useDeleteExercise();

  useEffect(() => {
    if (!visible) return;
    if (initial && initial !== 'new') {
      setName(initial.name);
      setCategory(initial.category as Category);
      setPattern(initial.pattern as Pattern);
      setDifficulty(initial.difficulty as 1 | 2 | 3);
      setIsCompound(initial.isCompound);
      setEquipment((initial.equipment as Equipment[]) ?? []);
      setTags((initial.clubbaTags as ClubbaTag[]) ?? []);
      setRepsB(initial.reps.beginner);
      setRepsI(initial.reps.intermediate);
      setRepsA(initial.reps.advanced);
      setScaler(initial.scaler ?? '');
      setImageUrl(initial.imageUrl ?? '');
      setCues((initial.cues ?? []).join('\n'));
      setRegressions((initial.regressions ?? []).join('\n'));
      setAlternatives((initial.alternatives ?? []).join(', '));
    } else if (initial === 'new') {
      setName('');
      setCategory('strength');
      setPattern('full_body');
      setDifficulty(1);
      setIsCompound(false);
      setEquipment(['bodyweight']);
      setTags([]);
      setRepsB('10 reps');
      setRepsI('15 reps');
      setRepsA('20 reps');
      setScaler('');
      setImageUrl('');
      setCues('');
      setRegressions('');
      setAlternatives('');
    }
  }, [initial, visible]);

  const toggle = <T,>(set: React.Dispatch<React.SetStateAction<T[]>>, value: T) => {
    set((cur) => (cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]));
  };

  const splitLines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
  const splitCsv = (s: string) => s.split(/[,\n]/).map((l) => l.trim()).filter(Boolean);

  const onSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Give the exercise a name.');
      return;
    }
    if (tags.length === 0) {
      Alert.alert('Pick a CLUBBA tag', 'Every exercise needs at least one CLUBBA category.');
      return;
    }
    const body: ExerciseInput = {
      name: name.trim(),
      category,
      pattern,
      difficulty,
      isCompound,
      equipment,
      reps: { beginner: repsB, intermediate: repsI, advanced: repsA },
      clubbaTags: tags,
      cues: isCoach ? splitLines(cues) : [],
      regressions: isCoach ? splitLines(regressions) : [],
      alternatives: isCoach ? splitCsv(alternatives) : [],
      ...(scaler.trim() ? { scaler: scaler.trim() } : {}),
      ...(imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}),
    };
    try {
      if (existing) {
        await update.mutateAsync({ id: existing.id, data: body });
      } else {
        await create.mutateAsync({ data: body });
      }
      onSaved();
    } catch (e: unknown) {
      Alert.alert('Save failed', (e as Error)?.message ?? 'Try again.');
    }
  };

  const onDelete = () => {
    if (!existing) return;
    Alert.alert('Delete this exercise?', `${existing.name} will be removed from your catalog.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await del.mutateAsync({ id: existing.id });
            onSaved();
          } catch (e: unknown) {
            Alert.alert('Delete failed', (e as Error)?.message ?? 'Try again.');
          }
        },
      },
    ]);
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalRoot}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Pressable onPress={onClose} hitSlop={12}><Feather name="x" size={22} color={Colors.white} /></Pressable>
            <Text style={styles.headerTitle}>
              {isReadOnly ? 'SYSTEM EXERCISE' : isNew ? 'NEW EXERCISE' : 'EDIT EXERCISE'}
            </Text>
            <View style={{ width: 22 }} />
          </View>

          <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {isReadOnly && (
              <Text style={styles.readOnlyBanner}>System exercises cannot be modified. Use Clone to make your own copy.</Text>
            )}

            <Field label="NAME">
              <TextInput style={styles.input} value={name} onChangeText={setName} editable={!isReadOnly} placeholderTextColor={Colors.muted} />
            </Field>

            <Field label="CATEGORY">
              <ChipRow options={CATEGORIES} active={category} onPress={(v) => setCategory(v)} disabled={isReadOnly} />
            </Field>

            <Field label="PATTERN">
              <ChipRow options={PATTERNS} active={pattern} onPress={(v) => setPattern(v)} disabled={isReadOnly} />
            </Field>

            <Field label="DIFFICULTY">
              <ChipRow options={[1, 2, 3] as const} active={difficulty} onPress={(v) => setDifficulty(v)} disabled={isReadOnly} render={(v) => `L${v}`} />
            </Field>

            <Field label="EQUIPMENT (multi)">
              <MultiChipRow options={EQUIPMENT} selected={equipment} onToggle={(v) => !isReadOnly && toggle(setEquipment, v)} />
            </Field>

            <Field label="CLUBBA TAGS (multi)">
              <MultiChipRow options={CLUBBA_TAGS} selected={tags} onToggle={(v) => !isReadOnly && toggle(setTags, v)} render={(v) => TAG_LABEL[v]} />
            </Field>

            <Field label="REPS · BEGINNER">
              <TextInput style={styles.input} value={repsB} onChangeText={setRepsB} editable={!isReadOnly} />
            </Field>
            <Field label="REPS · INTERMEDIATE">
              <TextInput style={styles.input} value={repsI} onChangeText={setRepsI} editable={!isReadOnly} />
            </Field>
            <Field label="REPS · ADVANCED">
              <TextInput style={styles.input} value={repsA} onChangeText={setRepsA} editable={!isReadOnly} />
            </Field>
            <Field label="SCALER (optional)">
              <TextInput style={styles.input} value={scaler} onChangeText={setScaler} editable={!isReadOnly} />
            </Field>
            <Field label="IMAGE URL (optional)">
              <TextInput
                style={styles.input}
                value={imageUrl}
                onChangeText={setImageUrl}
                editable={!isReadOnly}
                placeholder="https://…"
                placeholderTextColor={Colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
            </Field>

            <Pressable onPress={() => !isReadOnly && setIsCompound((v) => !v)} style={styles.checkRow}>
              <Feather name={isCompound ? 'check-square' : 'square'} size={18} color={Colors.gold} />
              <Text style={styles.checkLabel}>Compound movement</Text>
            </Pressable>

            {isCoach ? (
              <>
                <Text style={styles.sectionDivider}>COACH-ONLY FIELDS</Text>
                <Field label="CUES (one per line)">
                  <TextInput style={[styles.input, styles.textarea]} value={cues} onChangeText={setCues} multiline editable={!isReadOnly} />
                </Field>
                <Field label="REGRESSIONS (one per line)">
                  <TextInput style={[styles.input, styles.textarea]} value={regressions} onChangeText={setRegressions} multiline editable={!isReadOnly} />
                </Field>
                <Field label="ALTERNATIVES (comma- or newline-separated ids)">
                  <TextInput style={styles.input} value={alternatives} onChangeText={setAlternatives} editable={!isReadOnly} />
                </Field>
              </>
            ) : (
              <Text style={styles.memberNote}>
                Cues, regressions and alternatives are coach-only. Ask your coach to enable that role on your profile.
              </Text>
            )}

            {!isReadOnly && (
              <View style={{ gap: 10, marginTop: 16 }}>
                <Pressable
                  onPress={onSave}
                  disabled={create.isPending || update.isPending}
                  style={({ pressed }) => [styles.saveBtn, (pressed || create.isPending || update.isPending) && { opacity: 0.7 }]}
                >
                  {create.isPending || update.isPending
                    ? <ActivityIndicator color={Colors.arenaBlack} />
                    : <Text style={styles.saveBtnText}>{existing ? 'SAVE CHANGES' : 'CREATE EXERCISE'}</Text>}
                </Pressable>
                {existing && (
                  <Pressable
                    onPress={onDelete}
                    disabled={del.isPending}
                    style={({ pressed }) => [styles.deleteBtn, (pressed || del.isPending) && { opacity: 0.7 }]}
                  >
                    {del.isPending ? <ActivityIndicator color={Colors.danger} /> : <Text style={styles.deleteBtnText}>DELETE</Text>}
                  </Pressable>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function ChipRow<T extends string | number>({
  options, active, onPress, disabled, render,
}: { options: readonly T[]; active: T; onPress: (v: T) => void; disabled?: boolean; render?: (v: T) => string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagBarContent}>
      {options.map((o) => (
        <FilterChip
          key={String(o)}
          label={render ? render(o) : String(o)}
          active={active === o}
          onPress={() => !disabled && onPress(o)}
        />
      ))}
    </ScrollView>
  );
}

function MultiChipRow<T extends string>({
  options, selected, onToggle, render,
}: { options: readonly T[]; selected: T[]; onToggle: (v: T) => void; render?: (v: T) => string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagBarContent}>
      {options.map((o) => (
        <FilterChip
          key={o}
          label={render ? render(o) : o}
          active={selected.includes(o)}
          onPress={() => onToggle(o)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.arenaBlack },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: H_PAD, paddingBottom: 8 },
  headerTitle: { ...Typography.sectionTitle, color: Colors.white },
  iconBtn: { padding: 4 },

  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: H_PAD, marginTop: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: Colors.glass.baseFill, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.glass.borderSubtle,
  },
  searchInput: { flex: 1, color: Colors.white, fontSize: 15 },

  tagBar: { marginTop: 8, maxHeight: 44 },
  tagBarContent: { paddingHorizontal: H_PAD, gap: 8, alignItems: 'center' },
  divCol: { width: 1, height: 18, backgroundColor: Colors.divider, marginHorizontal: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: Colors.glass.whiteBorder,
    backgroundColor: Colors.glass.whiteFill,
  },
  chipActive: { backgroundColor: Colors.white },
  chipText: { ...Typography.label, color: Colors.white },
  chipTextActive: { color: Colors.arenaBlack },

  scroll: { paddingHorizontal: H_PAD, paddingTop: 12, gap: 16 },

  coachBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
    borderWidth: 1, borderColor: Colors.gold,
  },
  coachBadgeText: { ...Typography.label, color: Colors.gold },

  section: { gap: 8 },
  sectionLabel: { ...Typography.label, color: Colors.muted },
  card: {
    borderWidth: 1, borderColor: Colors.glass.borderSubtle,
    borderRadius: CARD_RADIUS, backgroundColor: Colors.glass.baseFill, overflow: 'hidden',
  },

  row: { paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowName: { ...Typography.pillText, color: Colors.white },
  rowMeta: { ...Typography.bodySmall, color: Colors.muted, marginTop: 2 },
  ownTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: Colors.glass.whiteFill },
  ownTagText: { ...Typography.label, color: Colors.white, fontSize: 10 },

  detail: { paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
  detailLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: { ...Typography.label, color: Colors.muted },
  detailValue: { ...Typography.bodyDetail, color: Colors.white, flexShrink: 1, textAlign: 'right' },
  detailBlock: { gap: 4 },
  detailBullet: { ...Typography.bodyDetail, color: Colors.white, opacity: 0.9 },
  readOnlyNote: { ...Typography.bodySmall, color: Colors.muted, fontStyle: 'italic', flex: 1 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: Colors.gold,
  },
  actionBtnText: { ...Typography.label, color: Colors.gold },

  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.divider, marginHorizontal: 16 },

  loadingRow: { paddingVertical: 24, alignItems: 'center' },
  errorBox: { padding: 12, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.glass.dangerBorder, backgroundColor: Colors.glass.baseFill },
  errorText: { ...Typography.bodyDetail, color: Colors.danger, textAlign: 'center' },
  offlineNote: { ...Typography.bodySmall, color: Colors.muted, textAlign: 'center', marginVertical: 4 },
  emptyText: { ...Typography.bodyDetail, color: Colors.muted, textAlign: 'center', marginTop: 24 },

  upsell: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: H_PAD },
  upsellTitle: { ...Typography.sectionTitle, color: Colors.gold, marginTop: 4 },
  upsellBody: { ...Typography.bodyDetail, color: Colors.white, textAlign: 'center', opacity: 0.85, maxWidth: 360 },
  upsellBtn: { marginTop: 8, paddingHorizontal: 22, paddingVertical: 14, borderRadius: 999, backgroundColor: Colors.gold },
  upsellBtnText: { ...Typography.buttonLabel, color: Colors.arenaBlack },

  // editor modal
  modalRoot: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.arenaBlack, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '92%', borderTopWidth: 1, borderColor: Colors.glass.borderSubtle,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: H_PAD, paddingVertical: 14 },
  modalScroll: { paddingHorizontal: H_PAD, paddingBottom: 32, gap: 14 },
  readOnlyBanner: {
    ...Typography.bodySmall, color: Colors.gold, padding: 10,
    borderWidth: 1, borderColor: Colors.gold, borderRadius: Radius.md, textAlign: 'center',
  },
  field: { gap: 6 },
  fieldLabel: { ...Typography.label, color: Colors.muted },
  input: {
    color: Colors.white, fontSize: 15,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.glass.borderSubtle,
    backgroundColor: Colors.glass.baseFill,
  },
  textarea: { minHeight: 90, textAlignVertical: 'top' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  checkLabel: { ...Typography.bodyDetail, color: Colors.white },
  sectionDivider: { ...Typography.label, color: Colors.gold, marginTop: 10 },
  memberNote: { ...Typography.bodySmall, color: Colors.muted, marginTop: 8, fontStyle: 'italic' },
  saveBtn: { backgroundColor: Colors.gold, paddingVertical: 14, borderRadius: 999, alignItems: 'center' },
  saveBtnText: { ...Typography.buttonLabel, color: Colors.arenaBlack },
  deleteBtn: { borderWidth: 1, borderColor: Colors.danger, paddingVertical: 14, borderRadius: 999, alignItems: 'center' },
  deleteBtnText: { ...Typography.buttonLabel, color: Colors.danger },
});
