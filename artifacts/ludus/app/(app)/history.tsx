import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, CARD_RADIUS, Spacing, getTopPad, getBotPad } from '@/constants/spacing';
import { useListRecentSessions } from '@workspace/api-client-react';

const FEEDBACK_LABELS: Record<string, string> = {
  too_easy: 'Too easy',
  just_right: 'Just right',
  too_hard: 'Too hard',
};

function HistoryRow({
  date,
  focus,
  durationStr,
  totalReps,
  feedback,
  rounds,
}: {
  date: string;
  focus: string;
  durationStr: string;
  totalReps: number;
  feedback: string | null;
  rounds: number;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Pressable
      onPress={() => setExpanded(e => !e)}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityLabel={`${focus} session on ${date}`}
      accessibilityHint="Tap to expand details"
    >
      <View style={styles.rowMain}>
        <View style={styles.rowLeft}>
          <Text style={styles.rowDate}>{date}</Text>
          <Text style={styles.rowFocus}>{focus}</Text>
        </View>
        <View style={styles.rowRight}>
          <Text style={styles.rowStat}>{durationStr}</Text>
          <Text style={styles.rowStatLabel}>{totalReps} reps</Text>
        </View>
        {feedback && (
          <View style={[
            styles.feedbackDot,
            feedback === 'too_easy' && styles.feedbackEasy,
            feedback === 'just_right' && styles.feedbackRight,
            feedback === 'too_hard' && styles.feedbackHard,
          ]} />
        )}
        <Feather
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={Colors.inkDim}
        />
      </View>
      {expanded && (
        <View style={styles.rowDetail}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Rounds</Text>
            <Text style={styles.detailValue}>{rounds}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Total reps</Text>
            <Text style={styles.detailValue}>{totalReps}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Duration</Text>
            <Text style={styles.detailValue}>{durationStr}</Text>
          </View>
          {feedback && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>How it felt</Text>
              <Text style={styles.detailValue}>{FEEDBACK_LABELS[feedback] ?? feedback}</Text>
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
}

function formatDate(epochMs: number): string {
  const d = new Date(epochMs);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

function focusLabel(focus: string | null | undefined): string {
  if (!focus) return 'Workout';
  const map: Record<string, string> = {
    push: 'Push',
    pull: 'Pull',
    lower: 'Lower body',
    full_body: 'Full body',
    conditioning: 'Conditioning',
    recovery: 'Recovery',
  };
  return map[focus] ?? focus.charAt(0).toUpperCase() + focus.slice(1);
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const topPad = getTopPad(insets.top);
  const botPad = getBotPad(insets.bottom);

  const { data, isLoading, isError, refetch } = useListRecentSessions({ limit: 100 });
  const sessions = data?.sessions ?? [];

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: botPad + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Feather name="chevron-left" size={22} color={Colors.white} />
          </Pressable>
          <Text style={styles.title}>Workout history</Text>
        </View>

        {isLoading && (
          <View style={styles.center}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.statusText}>Loading history…</Text>
          </View>
        )}

        {isError && (
          <View style={styles.center}>
            <Feather name="wifi-off" size={28} color={Colors.muted} />
            <Text style={styles.statusText}>Could not load history.</Text>
            <Pressable
              onPress={() => refetch()}
              style={({ pressed }) => [styles.retryBtn, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {!isLoading && !isError && sessions.length === 0 && (
          <View style={styles.center}>
            <Feather name="clock" size={32} color={Colors.muted} />
            <Text style={styles.statusText}>No completed sessions yet.</Text>
            <Text style={styles.statusSub}>Finish a workout and it will appear here.</Text>
          </View>
        )}

        {!isLoading && !isError && sessions.length > 0 && (
          <View style={styles.list}>
            {sessions.map((s) => {
              const durationMins = Math.floor(s.durationSeconds / 60);
              const durationSecs = s.durationSeconds % 60;
              const durationStr = durationMins > 0
                ? `${durationMins}m${durationSecs > 0 ? ` ${durationSecs}s` : ''}`
                : `${durationSecs}s`;
              return (
                <HistoryRow
                  key={s.id}
                  date={formatDate(s.date)}
                  focus={focusLabel(s.focus)}
                  durationStr={durationStr}
                  totalReps={s.totalReps}
                  feedback={s.feedback ?? null}
                  rounds={s.totalRounds}
                />
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  scroll: {
    paddingHorizontal: H_PAD,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.heading,
    color: Colors.white,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  statusText: {
    ...Typography.bodySm,
    color: Colors.muted,
    textAlign: 'center',
  },
  statusSub: {
    ...Typography.label,
    color: Colors.inkDim,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.accentDim,
    marginTop: 4,
  },
  retryText: {
    ...Typography.label,
    color: Colors.accent,
  },
  list: {
    gap: 1,
  },
  row: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  rowMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowDetail: {
    marginTop: 10,
    paddingLeft: 4,
    gap: 6,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    ...Typography.label,
    color: Colors.muted,
  },
  detailValue: {
    ...Typography.label,
    color: Colors.white,
  },
  rowLeft: {
    flex: 1,
    gap: 4,
  },
  rowDate: {
    ...Typography.label,
    color: Colors.muted,
  },
  rowFocus: {
    ...Typography.bodySm,
    color: Colors.white,
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  rowStat: {
    ...Typography.bodySm,
    color: Colors.white,
  },
  rowStatLabel: {
    ...Typography.label,
    color: Colors.muted,
  },
  feedbackDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.muted,
  },
  feedbackEasy: {
    backgroundColor: Colors.accent,
  },
  feedbackRight: {
    backgroundColor: Colors.accent,
    opacity: 0.6,
  },
  feedbackHard: {
    backgroundColor: '#888888',
  },
});
