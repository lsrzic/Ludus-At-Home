import { useSignIn } from '@clerk/expo';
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

type Step = 'request' | 'reset';

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, errors, fetchStatus } = useSignIn();

  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const busy = fetchStatus === 'fetching';

  const handleRequest = async () => {
    setLocalError(null);
    const created = await signIn.create({ identifier: email.trim() });
    if (created.error) return;
    const sent = await signIn.resetPasswordEmailCode.sendCode();
    if (sent.error) return;
    setStep('reset');
  };

  const handleResend = async () => {
    setLocalError(null);
    await signIn.resetPasswordEmailCode.sendCode();
  };

  const handleReset = async () => {
    setLocalError(null);
    const verify = await signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() });
    if (verify.error) return;
    const submit = await signIn.resetPasswordEmailCode.submitPassword({ password: newPassword });
    if (submit.error) return;
    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: ({ session }) => {
          if (session?.currentTask) return;
          router.replace('/' as never);
        },
      });
    } else {
      setLocalError('Password updated, but session could not be started. Please sign in.');
    }
  };

  const rawError =
    localError ??
    (errors.raw && errors.raw.length > 0
      ? (errors.raw[0] as { message?: string })?.message ?? null
      : null);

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
        <Text style={styles.title}>RESET PASSWORD</Text>
        <Text style={styles.subtitle}>
          {step === 'request'
            ? "Enter your email and we'll send a reset code."
            : `Enter the code we sent to ${email} and choose a new password.`}
        </Text>

        {step === 'request' ? (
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
                editable={!busy}
              />
              {errors.fields.identifier && (
                <Text style={styles.error}>{errors.fields.identifier.message}</Text>
              )}
            </View>
            {rawError && !errors.fields.identifier && (
              <Text style={styles.error}>{rawError}</Text>
            )}
            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                (!email || busy) && styles.primaryBtnDisabled,
                pressed && !busy && email && { opacity: 0.85 },
              ]}
              onPress={handleRequest}
              disabled={!email || busy}
            >
              <Text style={styles.primaryBtnText}>{busy ? 'SENDING…' : 'SEND CODE'}</Text>
            </Pressable>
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
                editable={!busy}
              />
              {errors.fields.code && (
                <Text style={styles.error}>{errors.fields.code.message}</Text>
              )}
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>NEW PASSWORD</Text>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                placeholder="At least 8 characters"
                placeholderTextColor={Colors.muted}
                editable={!busy}
              />
              {errors.fields.password && (
                <Text style={styles.error}>{errors.fields.password.message}</Text>
              )}
            </View>
            {rawError && !errors.fields.code && !errors.fields.password && (
              <Text style={styles.error}>{rawError}</Text>
            )}
            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                (!code || !newPassword || busy) && styles.primaryBtnDisabled,
                pressed && !busy && code && newPassword && { opacity: 0.85 },
              ]}
              onPress={handleReset}
              disabled={!code || !newPassword || busy}
            >
              <Text style={styles.primaryBtnText}>{busy ? 'SAVING…' : 'SET NEW PASSWORD'}</Text>
            </Pressable>
            <Pressable onPress={handleResend} disabled={busy}>
              <Text style={styles.secondaryLink}>Resend code</Text>
            </Pressable>
          </>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Remembered it? </Text>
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
