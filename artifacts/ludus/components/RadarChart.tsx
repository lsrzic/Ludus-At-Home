import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon, G, Line, Circle as SvgCircle } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { Stroke } from '@/constants/spacing';

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);

interface Metrics {
  power: number;
  engine: number;
  recovery: number;
  consistency: number;
  mobility: number;
}

interface Props {
  metrics: Metrics;
  size?: number;
}

const LABELS = ['POWER', 'ENGINE', 'RECOVERY', 'CONSISTENCY', 'MOBILITY'];

function pentagonPoints(cx: number, cy: number, r: number, startAngle = -90): string {
  return Array.from({ length: 5 }, (_, i) => {
    const angle = ((startAngle + i * 72) * Math.PI) / 180;
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
  }).join(' ');
}

function dataPoints(cx: number, cy: number, maxR: number, values: number[], startAngle = -90): string {
  return values.map((v, i) => {
    const angle = ((startAngle + i * 72) * Math.PI) / 180;
    const r = (v / 100) * maxR;
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
  }).join(' ');
}

export default function RadarChart({ metrics, size = 240 }: Props) {
  const animValue = useRef(new Animated.Value(0)).current;

  const values = [metrics.power, metrics.engine, metrics.recovery, metrics.consistency, metrics.mobility];
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.38;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, []);

  const LEVELS = [0.25, 0.5, 0.75, 1.0];

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {LEVELS.map(lvl => (
          <Polygon
            key={lvl}
            points={pentagonPoints(cx, cy, maxR * lvl)}
            fill="none"
            stroke={Colors.border}
            strokeWidth={Stroke.hair}
          />
        ))}
        {Array.from({ length: 5 }, (_, i) => {
          const angle = ((-90 + i * 72) * Math.PI) / 180;
          return (
            <Line
              key={i}
              x1={cx}
              y1={cy}
              x2={cx + maxR * Math.cos(angle)}
              y2={cy + maxR * Math.sin(angle)}
              stroke={Colors.border}
              strokeWidth={Stroke.hair}
            />
          );
        })}
        <Polygon
          points={dataPoints(cx, cy, maxR, values)}
          fill={Colors.crimson + '33'}
          stroke={Colors.crimson}
          strokeWidth={Stroke.thin}
        />
        {values.map((v, i) => {
          const angle = ((-90 + i * 72) * Math.PI) / 180;
          const r = (v / 100) * maxR;
          return (
            <SvgCircle
              key={i}
              cx={cx + r * Math.cos(angle)}
              cy={cy + r * Math.sin(angle)}
              r={4}
              fill={Colors.crimson}
            />
          );
        })}
      </Svg>
      {LABELS.map((label, i) => {
        const angle = ((-90 + i * 72) * Math.PI) / 180;
        const lx = cx + (maxR + 22) * Math.cos(angle);
        const ly = cy + (maxR + 22) * Math.sin(angle);
        return (
          <Text
            key={label}
            style={[
              styles.label,
              {
                position: 'absolute',
                left: lx - 40,
                top: ly - 10,
                width: 80,
                textAlign: 'center',
              },
            ]}
          >
            {label}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...Typography.tagSmall,
    color: Colors.stoneGrey,
    textTransform: 'uppercase',
  },
});
