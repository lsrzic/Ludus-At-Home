import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { Radius } from '@/constants/spacing';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string | null;
}

export default function AuthField({ label, error, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        placeholderTextColor={Colors.inkMute}
        onFocus={(e) => {
          setFocused(true);
          inputProps.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          inputProps.onBlur?.(e);
        }}
        style={[
          styles.input,
          focused && styles.inputFocused,
          !!error && styles.inputError,
        ]}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: {
    ...Typography.label,
    color: Colors.inkDim,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.white,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  inputFocused: {
    borderColor: Colors.accent,
    backgroundColor: Colors.surface2,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  error: { color: Colors.danger, fontSize: 12, fontFamily: 'Inter_400Regular' },
});
