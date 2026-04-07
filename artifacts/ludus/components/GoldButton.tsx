import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'danger';
  style?: ViewStyle;
}

export default function GoldButton({ label, onPress, loading, disabled, variant = 'primary', style }: Props) {
  if (variant === 'ghost') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [styles.ghost, { opacity: pressed ? 0.55 : 1 }, style]}
      >
        <Text style={styles.ghostText}>{label}</Text>
      </Pressable>
    );
  }

  if (variant === 'danger') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [styles.danger, { opacity: pressed ? 0.75 : 1 }, style]}
      >
        <Text style={styles.dangerText}>{label}</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.primary,
        disabled && styles.primaryDisabled,
        { opacity: pressed ? 0.82 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={Colors.arenaBlack} />
      ) : (
        <Text style={styles.primaryText}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    borderRadius: 4,
    backgroundColor: Colors.arenaGold,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryDisabled: {
    backgroundColor: Colors.border,
  },
  primaryText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2.5,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },
  ghost: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    textTransform: 'uppercase',
  },
  danger: {
    backgroundColor: '#E84040',
    borderRadius: 4,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2.5,
    color: Colors.white,
    textTransform: 'uppercase',
  },
});
