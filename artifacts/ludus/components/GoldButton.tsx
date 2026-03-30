import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { GoldGradient, Colors } from '@/constants/colors';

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
        style={({ pressed }) => [styles.ghost, { opacity: pressed ? 0.6 : 1 }, style]}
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
        style={({ pressed }) => [styles.danger, { opacity: pressed ? 0.8 : 1 }, style]}
      >
        <Text style={styles.dangerText}>{label}</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.wrapper, { opacity: pressed ? 0.85 : 1 }, style]}
    >
      <LinearGradient
        colors={[...(disabled ? [Colors.stoneGrey, '#444'] : GoldGradient)] as readonly [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color={Colors.arenaBlack} />
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 6,
    overflow: 'hidden',
  },
  gradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 16,
    letterSpacing: 2.5,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },
  ghost: {
    borderWidth: 1,
    borderColor: Colors.arenaGold,
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostText: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 14,
    letterSpacing: 1.5,
    color: Colors.arenaGold,
    textTransform: 'uppercase',
  },
  danger: {
    backgroundColor: Colors.forgeRed,
    borderRadius: 6,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerText: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 16,
    letterSpacing: 2.5,
    color: Colors.white,
    textTransform: 'uppercase',
  },
});
