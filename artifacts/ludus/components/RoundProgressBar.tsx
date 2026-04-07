import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';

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
    gap: 8,
  },
  segments: {
    flexDirection: 'row',
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  done: {
    backgroundColor: Colors.arenaGold,
  },
  active: {
    backgroundColor: Colors.championGold,
  },
  rest: {
    backgroundColor: Colors.steelBlue,
  },
  label: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.arenaGold,
    textAlign: 'center',
  },
});
