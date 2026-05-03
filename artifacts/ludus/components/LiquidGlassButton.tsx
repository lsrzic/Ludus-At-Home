import React, { useImperativeHandle, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';
import { CARD_RADIUS } from '@/constants/spacing';
import GlassPanel from './GlassPanel';

export interface GlassConfig {
  borderColor: string;
  solidFill: string;
  blurFill?: string;
  blurIntensity?: number;
}

export const ACCENT_GLASS: GlassConfig = {
  borderColor: 'transparent',
  solidFill: Colors.accent,
  blurFill: 'rgba(127,184,224,0.88)',
  blurIntensity: 24,
};

export const GHOST_GLASS: GlassConfig = {
  borderColor: Colors.border,
  solidFill: Colors.surface,
  blurFill: 'rgba(14,14,18,0.68)',
  blurIntensity: 30,
};

export const DANGER_GLASS: GlassConfig = {
  borderColor: Colors.glass.dangerBorder,
  solidFill: Colors.surface,
  blurFill: 'rgba(14,14,18,0.68)',
  blurIntensity: 30,
};

export interface LiquidGlassButtonHandle {
  animatePressIn: () => void;
  animatePressOut: () => void;
}

interface LiquidGlassButtonProps {
  glass: GlassConfig;
  borderRadius?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  glassRef?: React.Ref<LiquidGlassButtonHandle>;
}

export default function LiquidGlassButton({
  glass,
  borderRadius = CARD_RADIUS,
  children,
  style,
  disabled,
  glassRef,
}: LiquidGlassButtonProps) {
  const pressScale = useRef(new Animated.Value(1)).current;

  useImperativeHandle(glassRef, () => ({
    animatePressIn() {
      Animated.spring(pressScale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
    },
    animatePressOut() {
      Animated.spring(pressScale, { toValue: 1, useNativeDriver: true, speed: 22, bounciness: 5 }).start();
    },
  }));

  return (
    <Animated.View style={[styles.wrapper, style, { transform: [{ scale: pressScale }] }]}>
      <GlassPanel
        intensity={glass.blurIntensity ?? 30}
        fill={glass.blurFill ?? glass.solidFill}
        showTopHighlight={false}
        borderRadius={borderRadius}
        style={[
          styles.surface,
          {
            borderRadius,
            borderColor: glass.borderColor,
            opacity: disabled ? 0.45 : 1,
          },
        ]}
      >
        <View style={styles.content}>{children}</View>
      </GlassPanel>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
  },
  surface: {
    borderWidth: 1,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
