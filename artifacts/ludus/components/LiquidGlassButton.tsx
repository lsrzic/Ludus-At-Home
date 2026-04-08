import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useImperativeHandle, useRef } from 'react';
import { Animated, Easing, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

export interface GlassConfig {
  tintColor: string;
  tintOpacity: number;
  borderColor: string;
  highlightColor: string;
  highlightHeight?: number;
  bottomShadowColor?: string;
  bodyGradient?: readonly [string, string, string];
}

export const GOLD_GLASS: GlassConfig = {
  tintColor: '#C8860A',
  tintOpacity: 0.32,
  borderColor: 'rgba(255,213,79,0.65)',
  highlightColor: 'rgba(255,228,130,0.40)',
  highlightHeight: 30,
  bottomShadowColor: 'rgba(0,0,0,0.55)',
  bodyGradient: ['rgba(255,213,79,0.12)', 'rgba(200,134,10,0.18)', 'rgba(80,40,0,0.22)'],
};

export const GHOST_GLASS: GlassConfig = {
  tintColor: '#ffffff',
  tintOpacity: 0.04,
  borderColor: 'rgba(255,255,255,0.18)',
  highlightColor: 'rgba(255,255,255,0.12)',
  highlightHeight: 24,
  bottomShadowColor: 'rgba(0,0,0,0.40)',
};

export const DANGER_GLASS: GlassConfig = {
  tintColor: '#E84040',
  tintOpacity: 0.22,
  borderColor: 'rgba(232,64,64,0.55)',
  highlightColor: 'rgba(255,120,120,0.22)',
  highlightHeight: 24,
  bottomShadowColor: 'rgba(0,0,0,0.45)',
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
  const pressDepth = useRef(new Animated.Value(0)).current;

  useImperativeHandle(glassRef, () => ({
    animatePressIn() {
      Animated.parallel([
        Animated.spring(pressScale, { toValue: 0.965, useNativeDriver: true, speed: 50, bounciness: 0 }),
        Animated.timing(highlightOpacity, { toValue: 0.25, duration: 60, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pressDepth, { toValue: 1, duration: 60, useNativeDriver: true }),
      ]).start();
    },
    animatePressOut() {
      Animated.parallel([
        Animated.spring(pressScale, { toValue: 1, useNativeDriver: true, speed: 22, bounciness: 5 }),
        Animated.timing(highlightOpacity, { toValue: 1, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pressDepth, { toValue: 0, duration: 180, useNativeDriver: true }),
      ]).start();
    },
  }));

  const highlightHeight = glass.highlightHeight ?? 14;

  return (
    <Animated.View style={[styles.wrapper, style, { transform: [{ scale: pressScale }] }]}>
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
          <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(12,8,2,0.92)' }]} />
        )}

        {glass.bodyGradient ? (
          <LinearGradient
            colors={glass.bodyGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: glass.tintColor, opacity: glass.tintOpacity, borderRadius },
            ]}
          />
        )}

        {glass.tintColor && glass.bodyGradient && (
          <View
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: glass.tintColor, opacity: glass.tintOpacity * 0.6, borderRadius },
            ]}
          />
        )}

        <Animated.View
          style={[
            styles.topHighlight,
            { opacity: highlightOpacity, height: highlightHeight },
          ]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={[glass.highlightColor, 'rgba(255,255,255,0.0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        </Animated.View>

        {glass.bottomShadowColor && (
          <View style={[styles.bottomShadow, { backgroundColor: glass.bottomShadowColor, borderRadius }]} pointerEvents="none" />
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
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomShadow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 6,
    opacity: 0.6,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
