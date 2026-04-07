import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useImperativeHandle, useRef } from 'react';
import { Animated, Easing, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

export interface GlassConfig {
  tintColor: string;
  tintOpacity: number;
  borderColor: string;
  glowColor: string;
  highlightColor: string;
}

export const GOLD_GLASS: GlassConfig = {
  tintColor: '#ffc003',
  tintOpacity: 0.20,
  borderColor: 'rgba(255,192,3,0.55)',
  glowColor: '#ffc003',
  highlightColor: 'rgba(255,255,255,0.30)',
};

export const GHOST_GLASS: GlassConfig = {
  tintColor: '#ffffff',
  tintOpacity: 0.04,
  borderColor: 'rgba(255,255,255,0.20)',
  glowColor: 'rgba(255,255,255,0.12)',
  highlightColor: 'rgba(255,255,255,0.15)',
};

export const DANGER_GLASS: GlassConfig = {
  tintColor: '#E84040',
  tintOpacity: 0.22,
  borderColor: 'rgba(232,64,64,0.55)',
  glowColor: 'rgba(232,64,64,0.45)',
  highlightColor: 'rgba(255,120,120,0.22)',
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
  const highlightOpacity = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(1)).current;

  useImperativeHandle(glassRef, () => ({
    animatePressIn() {
      Animated.parallel([
        Animated.spring(pressScale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 0 }),
        Animated.timing(highlightOpacity, { toValue: 0.3, duration: 80, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 0.3, duration: 80, useNativeDriver: true }),
      ]).start();
    },
    animatePressOut() {
      Animated.parallel([
        Animated.spring(pressScale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 4 }),
        Animated.timing(highlightOpacity, { toValue: 1, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 1, duration: 160, useNativeDriver: true }),
      ]).start();
    },
  }));

  return (
    <Animated.View style={[styles.wrapper, style, { transform: [{ scale: pressScale }] }]}>
      <Animated.View
        style={[
          styles.glowRing,
          {
            borderRadius,
            shadowColor: glass.glowColor,
            opacity: glowOpacity,
          },
        ]}
        pointerEvents="none"
      />
      <View
        style={[
          styles.glassContainer,
          {
            borderRadius,
            borderColor: glass.borderColor,
            opacity: disabled ? 0.45 : 1,
          },
        ]}
      >
        {Platform.OS !== 'web' ? (
          <BlurView intensity={22} tint="dark" style={StyleSheet.absoluteFillObject} />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(18,14,4,0.88)' }]} />
        )}
        <View
          style={[
            StyleSheet.absoluteFillObject,
            { backgroundColor: glass.tintColor, opacity: glass.tintOpacity, borderRadius },
          ]}
        />
        <Animated.View style={[styles.topHighlight, { opacity: highlightOpacity }]} pointerEvents="none">
          <LinearGradient
            colors={[glass.highlightColor, 'rgba(255,255,255,0.0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        </Animated.View>
        <View style={styles.content}>{children}</View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
  },
  glowRing: {
    position: 'absolute',
    top: 4,
    left: 0,
    right: 0,
    bottom: -6,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 10,
  },
  glassContainer: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 14,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
