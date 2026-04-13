import React, { useImperativeHandle, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import { CARD_RADIUS } from '@/constants/spacing';

export interface GlassConfig {
  tintColor: string;
  borderColor: string;
  solidFill?: string;
  mirror?: boolean;
}

export const GOLD_GLASS: GlassConfig = {
  tintColor: Colors.white,
  borderColor: 'transparent',
  solidFill: Colors.white,
};

export const GHOST_GLASS: GlassConfig = {
  tintColor: Colors.white,
  borderColor: Colors.glass.whiteBorder,
  solidFill: 'transparent',
};

export const DANGER_GLASS: GlassConfig = {
  tintColor: Colors.danger,
  borderColor: Colors.glass.dangerBorder,
  solidFill: 'transparent',
};

export const MIRROR_GLASS: GlassConfig = {
  tintColor: Colors.white,
  borderColor: Colors.glass.mirrorBorder,
  solidFill: Colors.glass.mirrorFill,
  mirror: true,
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
          styles.glassContainer,
          {
            borderRadius,
            borderColor: glass.borderColor,
            backgroundColor: glass.solidFill ?? Colors.depth.surface,
            opacity: disabled ? 0.45 : 1,
          },
        ]}
      >
        {glass.mirror && (
          <>
            <LinearGradient
              colors={Colors.gradient.mirrorSheen}
              locations={[0, 0.18, 0.45, 0.72, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFillObject, { borderRadius }]}
            />
            <LinearGradient
              colors={Colors.gradient.mirrorTop}
              locations={[0, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 0.28 }}
              style={[StyleSheet.absoluteFillObject, { borderRadius }]}
            />
          </>
        )}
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
