import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { Spacing, Stroke, Radius } from '@/constants/spacing';

interface Props {
  totalRounds: number;
  currentRound: number;
  isRest?: boolean;
}

export default function RoundProgressBar({ totalRounds, currentRound, isRest }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.segments}>
        {Array.from({ length: totalRounds }, (_, i) => {
          const num = i + 1;
          const done = num < currentRound;
          const active = num === currentRound;
          return (
            <View
              key={i}
              style={[
                styles.segment,
                done && styles.done,
                active && (isRest ? styles.rest : styles.active),
              ]}
            />
          );
        })}
      </View>
      <Text style={styles.label}>
        {isRest ? 'REST' : `ROUND ${currentRound} OF ${totalRounds}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  segments: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  segment: {
    flex: 1,
    height: Stroke.med + 1,
    borderRadius: Radius.sm / 4,
    backgroundColor: Colors.border,
  },
  done: {
    backgroundColor: Colors.crimson,
  },
  active: {
    backgroundColor: Colors.crimson,
  },
  rest: {
    backgroundColor: Colors.stoneGrey,
  },
  label: {
    ...Typography.roundLabel,
    color: Colors.stoneGrey,
    textAlign: 'center',
  },
});
