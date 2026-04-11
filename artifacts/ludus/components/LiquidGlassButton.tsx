import React, { useImperativeHandle, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export interface GlassConfig {
  tintColor: string;
  borderColor: string;
  solidFill?: string;
  mirror?: boolean;
}

export const GOLD_GLASS: GlassConfig = {
  tintColor: '#FFFFFF',
  borderColor: 'transparent',
  solidFill: '#FFFFFF',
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

export const MIRROR_GLASS: GlassConfig = {
  tintColor: '#ffffff',
  borderColor: 'rgba(220,235,255,0.75)',
  solidFill: 'rgba(160,185,220,0.18)',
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
        {glass.mirror && (
          <>
            <LinearGradient
              colors={[
                'rgba(255,255,255,0.55)',
                'rgba(200,220,255,0.18)',
                'rgba(180,160,240,0.10)',
                'rgba(120,200,255,0.14)',
                'rgba(255,255,255,0.04)',
              ]}
              locations={[0, 0.18, 0.45, 0.72, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFillObject, { borderRadius }]}
            />
            <LinearGradient
              colors={[
                'rgba(255,255,255,0.60)',
                'rgba(255,255,255,0.00)',
              ]}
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
