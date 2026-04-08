import React, { useImperativeHandle, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

export interface GlassConfig {
  tintColor: string;
  borderColor: string;
  solidFill?: string;
}

export const GOLD_GLASS: GlassConfig = {
  tintColor: '#9B1D20',
  borderColor: 'transparent',
  solidFill: '#9B1D20',
};

export const GHOST_GLASS: GlassConfig = {
  tintColor: '#ffffff',
  borderColor: 'rgba(255,255,255,0.22)',
  solidFill: 'transparent',
};

export const DANGER_GLASS: GlassConfig = {
  tintColor: '#E84040',
  borderColor: 'rgba(232,64,64,0.55)',
  solidFill: 'transparent',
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
  borderRadius = 4,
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
          styles.glassContainer,
          {
            borderRadius,
            borderColor: glass.borderColor,
            backgroundColor: glass.solidFill ?? '#1A1A1A',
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
  glassContainer: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
