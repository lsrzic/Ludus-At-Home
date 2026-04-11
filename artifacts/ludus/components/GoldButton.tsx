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
import { FontFamily } from '@/constants/typography';
import LiquidGlassButton, {
  DANGER_GLASS,
  GHOST_GLASS,
  GOLD_GLASS,
  MIRROR_GLASS,
  LiquidGlassButtonHandle,
} from './LiquidGlassButton';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'danger' | 'mirror';
  style?: StyleProp<ViewStyle>;
}

export default function GoldButton({ label, onPress, loading, disabled, variant = 'primary', style }: Props) {
  const glassRef = useRef<LiquidGlassButtonHandle>(null);

  const handlePressIn = () => glassRef.current?.animatePressIn();
  const handlePressOut = () => glassRef.current?.animatePressOut();

  const glass =
    variant === 'danger'
      ? DANGER_GLASS
      : variant === 'ghost'
      ? GHOST_GLASS
      : variant === 'mirror'
      ? MIRROR_GLASS
      : GOLD_GLASS;
  const borderRadius = variant === 'primary' ? 999 : 6;

  const textStyle =
    variant === 'primary'
      ? styles.primaryText
      : variant === 'mirror'
      ? styles.mirrorText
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
          <ActivityIndicator color={variant === 'primary' ? Colors.arenaBlack : variant === 'mirror' ? '#ffffff' : Colors.stoneGrey} />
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
    height: 56,
  },
  pressableSecondary: {
    paddingVertical: 15,
  },
  primaryText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },
  ghostText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    textTransform: 'uppercase',
  },
  dangerText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2.5,
    color: '#FF8080',
    textTransform: 'uppercase',
  },
  mirrorText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 2,
    color: '#ffffff',
    textTransform: 'uppercase',
  },
});
