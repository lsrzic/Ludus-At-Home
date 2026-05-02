import { useSignUp } from '@clerk/expo';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, BTN_H, BTN_RADIUS_PILL, Radius } from '@/constants/spacing';

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const { signUp, errors, fetchStatus } = useSignUp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');

  const needsCode =
    signUp.status === 'missing_requirements' &&
    signUp.unverifiedFields.includes('email_address') &&
    signUp.missingFields.length === 0;

  const handleStart = async () => {
    const { error } = await signUp.password({ emailAddress: email, password });
    if (error) return;
    await signUp.verifications.sendEmailCode();
  };

  const handleVerify = async () => {
    await signUp.verifications.verifyEmailCode({ code });
    if (signUp.status === 'complete') {
      await signUp.finalize({
        navigate: ({ session }) => {
          if (session?.currentTask) return;
          router.replace('/');
        },
      });
    }
  };

  const busy = fetchStatus === 'fetching';

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.eyebrow}>LUDUS · ARENA</Text>
        <Text style={styles.title}>{needsCode ? 'VERIFY EMAIL' : 'CREATE ACCOUNT'}</Text>
        <Text style={styles.subtitle}>
          {needsCode ? `Enter the 6-digit code sent to ${email}.` : 'Begin your training journey.'}
        </Text>

        {!needsCode ? (
          <>
            <View style={styles.field}>
              <Text style={styles.label}>EMAIL</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                placeholder="you@example.com"
                placeholderTextColor={Colors.muted}
              />
              {errors.fields.emailAddress && (
                <Text style={styles.error}>{errors.fields.emailAddress.message}</Text>
              )}
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>PASSWORD</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="At least 8 characters"
                placeholderTextColor={Colors.muted}
              />
              {errors.fields.password && (
                <Text style={styles.error}>{errors.fields.password.message}</Text>
              )}
            </View>
            {errors.raw && errors.raw.length > 0 && !errors.fields.emailAddress && !errors.fields.password && (
              <Text style={styles.error}>{(errors.raw[0] as { message?: string })?.message ?? 'Sign-up failed'}</Text>
            )}
            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                (!email || !password || busy) && styles.primaryBtnDisabled,
                pressed && !busy && { opacity: 0.85 },
              ]}
              onPress={handleStart}
              disabled={!email || !password || busy}
            >
              <Text style={styles.primaryBtnText}>{busy ? 'WORKING…' : 'CONTINUE'}</Text>
            </Pressable>
            <View nativeID="clerk-captcha" />
          </>
        ) : (
          <>
            <View style={styles.field}>
              <Text style={styles.label}>VERIFICATION CODE</Text>
              <TextInput
                style={styles.input}
                value={code}
                onChangeText={setCode}
                keyboardType="numeric"
                placeholder="123456"
                placeholderTextColor={Colors.muted}
              />
              {errors.fields.code && (
                <Text style={styles.error}>{errors.fields.code.message}</Text>
              )}
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                (!code || busy) && styles.primaryBtnDisabled,
                pressed && !busy && { opacity: 0.85 },
              ]}
              onPress={handleVerify}
              disabled={!code || busy}
            >
              <Text style={styles.primaryBtnText}>{busy ? 'VERIFYING…' : 'VERIFY'}</Text>
            </Pressable>
            <Pressable onPress={() => signUp.verifications.sendEmailCode()}>
              <Text style={styles.secondaryLink}>Resend code</Text>
            </Pressable>
          </>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already a member? </Text>
          <Link href={'/sign-in' as never} replace>
            <Text style={styles.footerLink}>Sign in</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.arenaBlack },
  scroll: { paddingHorizontal: H_PAD, gap: 16 },
  eyebrow: { ...Typography.label, color: Colors.gold, textTransform: 'uppercase', marginBottom: 8 },
  title: { ...Typography.heroTitle, color: Colors.white },
  subtitle: { ...Typography.bodySmall, color: Colors.muted, marginBottom: 16 },
  field: { gap: 6 },
  label: { ...Typography.label, color: Colors.muted, textTransform: 'uppercase' },
  input: {
    backgroundColor: Colors.glass.baseFill,
    borderWidth: 1,
    borderColor: Colors.glass.borderSubtle,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.white,
    fontSize: 16,
  },
  error: { color: Colors.crimson, fontSize: 13 },
  primaryBtn: {
    height: BTN_H,
    backgroundColor: Colors.white,
    borderRadius: BTN_RADIUS_PILL,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryBtnDisabled: { opacity: 0.4 },
  primaryBtnText: { ...Typography.buttonLabel, color: Colors.arenaBlack, textTransform: 'uppercase' },
  secondaryLink: { color: Colors.gold, textAlign: 'center', marginTop: 12, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: Colors.muted, fontSize: 14 },
  footerLink: { color: Colors.gold, fontSize: 14, fontWeight: '600' },
});
