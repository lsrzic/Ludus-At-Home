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
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, getTopPad, getBotPad, PadPreset } from '@/constants/spacing';
import GoldButton from '@/components/GoldButton';
import AuthField from '@/components/AuthField';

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
    (errors.raw && errors.raw.length > 0 &&
     !errors.fields.identifier && !errors.fields.code && !errors.fields.password
      ? (errors.raw[0] as { message?: string })?.message ?? null
      : null);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: getTopPad(insets.top, PadPreset.auth),
            paddingBottom: getBotPad(insets.bottom, { offset: 16, min: 24 }),
          },
        ]}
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
            <AuthField
              label="EMAIL"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="you@example.com"
              editable={!busy}
              error={errors.fields.identifier?.message}
            />
            {rawError && <Text style={styles.error}>{rawError}</Text>}
            <View style={styles.ctaWrap}>
              <GoldButton
                label={busy ? 'SENDING…' : 'SEND CODE'}
                variant="primary"
                onPress={handleRequest}
                loading={busy}
                disabled={!email}
              />
            </View>
          </>
        ) : (
          <>
            <AuthField
              label="VERIFICATION CODE"
              value={code}
              onChangeText={setCode}
              keyboardType="numeric"
              placeholder="123456"
              editable={!busy}
              error={errors.fields.code?.message}
            />
            <AuthField
              label="NEW PASSWORD"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              placeholder="At least 8 characters"
              editable={!busy}
              error={errors.fields.password?.message}
            />
            {rawError && <Text style={styles.error}>{rawError}</Text>}
            <View style={styles.ctaWrap}>
              <GoldButton
                label={busy ? 'SAVING…' : 'SET NEW PASSWORD'}
                variant="primary"
                onPress={handleReset}
                loading={busy}
                disabled={!code || !newPassword}
              />
            </View>
            <Pressable
              onPress={handleResend}
              disabled={busy}
              style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.6 }]}
            >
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
  error: { color: Colors.crimson, fontSize: 13 },
  ctaWrap: { marginTop: 8 },
  secondaryBtn: { alignSelf: 'center', marginTop: 12 },
  secondaryLink: { color: Colors.gold, textAlign: 'center', fontSize: 14, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: Colors.muted, fontSize: 14 },
  footerLink: { color: Colors.gold, fontSize: 14, fontWeight: '600' },
});
