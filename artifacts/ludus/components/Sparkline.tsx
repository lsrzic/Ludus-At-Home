import React from 'react';
import Svg, { Polyline } from 'react-native-svg';
import { Colors } from '@/constants/colors';

interface Props {
  data: number[];
  width?: number;
  height?: number;
  stroke?: string;
  strokeWidth?: number;
}

export default function Sparkline({
  data,
  width = 78,
  height = 22,
  stroke = Colors.accent,
  strokeWidth = 1.4,
}: Props) {
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data
    .map(
      (v, i) =>
        `${(i / (data.length - 1)) * width},${height - ((v - min) / range) * height}`,
    )
    .join(' ');
  return (
    <Svg width={width} height={height}>
      <Polyline points={pts} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
    </Svg>
  );
}
