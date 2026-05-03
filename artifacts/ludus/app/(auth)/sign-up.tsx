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
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, getTopPad, getBotPad, PadPreset } from '@/constants/spacing';
import GoldButton from '@/components/GoldButton';
import AuthField from '@/components/AuthField';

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
  const rawError =
    errors.raw && errors.raw.length > 0 &&
    !errors.fields.emailAddress && !errors.fields.password && !errors.fields.code
      ? (errors.raw[0] as { message?: string })?.message ?? 'Sign-up failed'
      : null;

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
        <Text style={styles.title}>{needsCode ? 'VERIFY EMAIL' : 'CREATE ACCOUNT'}</Text>
        <Text style={styles.subtitle}>
          {needsCode ? `Enter the 6-digit code sent to ${email}.` : 'Begin your training journey.'}
        </Text>

        {!needsCode ? (
          <>
            <AuthField
              label="EMAIL"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="you@example.com"
              error={errors.fields.emailAddress?.message}
            />
            <AuthField
              label="PASSWORD"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="At least 8 characters"
              error={errors.fields.password?.message}
            />
            {rawError && <Text style={styles.error}>{rawError}</Text>}
            <View style={styles.ctaWrap}>
              <GoldButton
                label={busy ? 'WORKING…' : 'CONTINUE'}
                variant="primary"
                onPress={handleStart}
                loading={busy}
                disabled={!email || !password}
              />
            </View>
            <View nativeID="clerk-captcha" />
          </>
        ) : (
          <>
            <AuthField
              label="VERIFICATION CODE"
              value={code}
              onChangeText={setCode}
              keyboardType="numeric"
              placeholder="123456"
              error={errors.fields.code?.message}
            />
            <View style={styles.ctaWrap}>
              <GoldButton
                label={busy ? 'VERIFYING…' : 'VERIFY'}
                variant="primary"
                onPress={handleVerify}
                loading={busy}
                disabled={!code}
              />
            </View>
            <Pressable
              onPress={() => signUp.verifications.sendEmailCode()}
              style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.6 }]}
            >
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
  error: { color: Colors.crimson, fontSize: 13 },
  ctaWrap: { marginTop: 8 },
  secondaryBtn: { alignSelf: 'center', marginTop: 12 },
  secondaryLink: { color: Colors.gold, textAlign: 'center', fontSize: 14, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: Colors.muted, fontSize: 14 },
  footerLink: { color: Colors.gold, fontSize: 14, fontWeight: '600' },
});
