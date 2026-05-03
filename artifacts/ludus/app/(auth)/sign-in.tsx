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

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, errors, fetchStatus } = useSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async () => {
    const { error } = await signIn.password({ identifier: email, password });
    if (error) return;
    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: ({ session }) => {
          if (session?.currentTask) return;
          router.replace('/');
        },
      });
    }
  };

  const busy = fetchStatus === 'fetching';
  const disabled = !email || !password;

  const rawError =
    errors.raw && errors.raw.length > 0 && !errors.fields.identifier && !errors.fields.password
      ? (errors.raw[0] as { message?: string })?.message ?? 'Sign-in failed'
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
        <Text style={styles.title}>WELCOME BACK</Text>
        <Text style={styles.subtitle}>Sign in to enter the arena.</Text>

        <AuthField
          label="EMAIL"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="you@example.com"
          error={errors.fields.identifier?.message}
        />

        <AuthField
          label="PASSWORD"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
          placeholder="••••••••"
          error={errors.fields.password?.message}
        />

        {rawError && <Text style={styles.error}>{rawError}</Text>}

        <View style={styles.ctaWrap}>
          <GoldButton
            label={busy ? 'SIGNING IN…' : 'SIGN IN'}
            variant="primary"
            onPress={handleSubmit}
            loading={busy}
            disabled={disabled}
          />
        </View>

        <Link href={'/forgot-password' as never} asChild>
          <Pressable style={({ pressed }) => [styles.forgotLink, pressed && { opacity: 0.6 }]}>
            <Text style={styles.forgotLinkText}>Forgot password?</Text>
          </Pressable>
        </Link>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New here? </Text>
          <Link href={'/sign-up' as never} replace>
            <Text style={styles.footerLink}>Create an account</Text>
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
  forgotLink: { alignSelf: 'center', marginTop: 12 },
  forgotLinkText: { color: Colors.gold, fontSize: 14, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: Colors.muted, fontSize: 14 },
  footerLink: { color: Colors.gold, fontSize: 14, fontWeight: '600' },
});
