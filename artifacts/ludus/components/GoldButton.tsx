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

  const glass = variant === 'danger' ? DANGER_GLASS : variant === 'ghost' ? GHOST_GLASS : GOLD_GLASS;

  const paddingV = variant === 'ghost' ? 15 : 18;
  const textStyle = variant === 'primary'
    ? styles.primaryText
    : variant === 'ghost'
    ? styles.ghostText
    : styles.dangerText;

  return (
    <LiquidGlassButton
      glass={glass}
      borderRadius={4}
      disabled={disabled}
      glassRef={glassRef}
      style={style}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[styles.pressable, { paddingVertical: paddingV }]}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? Colors.arenaGold : Colors.stoneGrey} />
        ) : (
          <Text style={textStyle}>{label}</Text>
        )}
      </Pressable>
    </LiquidGlassButton>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 3,
    color: Colors.championGold,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(255,192,3,0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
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
});
