import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  score: number;
  status: string;
  statusColor: string;
  delta: number;
}

const RADIUS = 80;
const STROKE = 10;
const SIZE = (RADIUS + STROKE) * 2 + 4;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ReadinessRing({ score, status, statusColor, delta }: Props) {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: score / 100,
      duration: 1400,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const dashOffset = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE} style={styles.svg}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={Colors.border}
          strokeWidth={STROKE}
          fill="none"
        />
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={Colors.arenaGold}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.score}>{score}</Text>
        {delta !== 0 && (
          <Text style={[styles.delta, { color: delta > 0 ? Colors.successGreen : Colors.forgeRed }]}>
            {delta > 0 ? '↑' : '↓'} {Math.abs(delta)}
          </Text>
        )}
      </View>
      <Text style={[styles.status, { color: statusColor }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  svg: {},
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 52,
    color: Colors.white,
    lineHeight: 56,
  },
  delta: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 16,
    letterSpacing: 1,
  },
  status: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 13,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
});
