import { BlurView } from 'expo-blur';
import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';

interface GlassPanelProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: 'dark' | 'light' | 'default';
  fill?: string;
  showTopHighlight?: boolean;
  borderRadius?: number;
}

export default function GlassPanel({
  children,
  style,
  intensity = 30,
  tint = 'dark',
  fill = 'rgba(14,14,18,0.72)',
  showTopHighlight = true,
  borderRadius,
}: GlassPanelProps) {
  const radiusStyle = borderRadius !== undefined ? { borderRadius } : undefined;
  const topCornerStyle =
    borderRadius !== undefined
      ? { borderTopLeftRadius: borderRadius, borderTopRightRadius: borderRadius }
      : undefined;

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.base, radiusStyle, style]}>
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: fill }, radiusStyle]} />
        {showTopHighlight && <View style={[styles.topHighlight, topCornerStyle]} />}
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.base, radiusStyle, style]}>
      <BlurView intensity={intensity} tint={tint} style={StyleSheet.absoluteFillObject} />
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: fill }]} />
      {showTopHighlight && <View style={[styles.topHighlight, topCornerStyle]} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.glass.whiteBorder,
  },
});
