import React, { useImperativeHandle, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';
import { CARD_RADIUS } from '@/constants/spacing';

export interface GlassConfig {
  borderColor: string;
  solidFill: string;
}

export const ACCENT_GLASS: GlassConfig = {
  borderColor: 'transparent',
  solidFill: Colors.accent,
};

export const GHOST_GLASS: GlassConfig = {
  borderColor: Colors.border,
  solidFill: Colors.surface,
};

export const DANGER_GLASS: GlassConfig = {
  borderColor: Colors.glass.dangerBorder,
  solidFill: Colors.surface,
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
      <View
        style={[
          styles.surface,
          {
            borderRadius,
            borderColor: glass.borderColor,
            backgroundColor: glass.solidFill,
            opacity: disabled ? 0.45 : 1,
          },
        ]}
      >
        <View style={styles.content}>{children}</View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
  },
  surface: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
