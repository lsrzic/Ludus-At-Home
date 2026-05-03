import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { BTN_H, BTN_RADIUS_PILL, CARD_RADIUS } from '@/constants/spacing';
import LiquidGlassButton, {
  ACCENT_GLASS,
  DANGER_GLASS,
  GHOST_GLASS,
  LiquidGlassButtonHandle,
} from './LiquidGlassButton';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'danger';
  style?: StyleProp<ViewStyle>;
}

export default function GoldButton({ label, onPress, loading, disabled, variant = 'primary', style }: Props) {
  const glassRef = useRef<LiquidGlassButtonHandle>(null);

  const handlePressIn = () => glassRef.current?.animatePressIn();
  const handlePressOut = () => glassRef.current?.animatePressOut();

  const glass =
    variant === 'danger' ? DANGER_GLASS : variant === 'ghost' ? GHOST_GLASS : ACCENT_GLASS;
  const borderRadius = variant === 'primary' ? BTN_RADIUS_PILL : CARD_RADIUS;

  const textStyle =
    variant === 'primary'
      ? styles.primaryText
      : variant === 'ghost'
      ? styles.ghostText
      : styles.dangerText;

  const pressableStyle = variant === 'primary' ? styles.pressablePrimary : styles.pressableSecondary;

  return (
    <LiquidGlassButton
      glass={glass}
      borderRadius={borderRadius}
      disabled={disabled}
      glassRef={glassRef}
      style={style}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[styles.pressableBase, pressableStyle]}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? Colors.arenaBlack : Colors.white} />
        ) : (
          <Text style={textStyle}>{label}</Text>
        )}
      </Pressable>
    </LiquidGlassButton>
  );
}

const styles = StyleSheet.create({
  pressableBase: {
    width: '100%',
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressablePrimary: {
    height: BTN_H,
  },
  pressableSecondary: {
    paddingVertical: 14,
  },
  primaryText: {
    ...Typography.button,
    color: Colors.arenaBlack,
  },
  ghostText: {
    ...Typography.button,
    color: Colors.white,
  },
  dangerText: {
    ...Typography.button,
    color: Colors.danger,
  },
});
