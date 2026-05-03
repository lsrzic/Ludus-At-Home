import { Colors } from '../constants/colors';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function DevHomeButton() {
  const router = useRouter();

  return (
    <View style={styles.container} pointerEvents="box-none">
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={() => router.replace('/home')}
      >
        <Text style={styles.label}>⌂</Text>
        <Text style={styles.devLabel}>Dev</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 60,
    left: 12,
    zIndex: 9999,
    elevation: 9999,
    pointerEvents: 'box-none',
  },
  button: {
    backgroundColor: Colors.accent,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 40,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    fontSize: 18,
    color: '#000',
    lineHeight: 20,
  },
  devLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 1,
    lineHeight: 10,
  },
});
