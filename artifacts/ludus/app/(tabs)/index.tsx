import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, GoldGradient } from '@/constants/colors';
import { useUser } from '@/context/UserContext';

const { width } = Dimensions.get('window');
const GLOW_SIZE = Math.min(width * 0.9, 420);

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const { profile, isLoading } = useUser();

  const glowAnim = useRef(new Animated.Value(0.5)).current;

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;

  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(22)).current;

  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleY = useRef(new Animated.Value(18)).current;

  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(14)).current;

  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const buttonY = useRef(new Animated.Value(44)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 2600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    ).start();

    const fadeIn = (opacity: Animated.Value, y: Animated.Value, delay: number, dur = 480) =>
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: dur, useNativeDriver: false }),
          Animated.timing(y, { toValue: 0, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        ]).start();
      }, delay);

    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(setTimeout(() => {
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: false }),
        Animated.timing(logoScale, { toValue: 1, duration: 600, easing: Easing.out(Easing.back(1.2)), useNativeDriver: false }),
      ]).start();
    }, 80));
    timers.push(fadeIn(titleOpacity, titleY, 700, 450));
    timers.push(fadeIn(subtitleOpacity, subtitleY, 950, 360));
    timers.push(fadeIn(taglineOpacity, taglineY, 1160, 340));
    timers.push(fadeIn(buttonOpacity, buttonY, 1420, 520));

    return () => {
      glowAnim.stopAnimation();
      timers.forEach(clearTimeout);
    };
  }, []);

  function handleEnter() {
    if (isLoading) return;
    if (profile?.onboardingComplete) {
      router.replace('/home');
    } else {
      router.replace('/onboarding');
    }
  }

  const glowOpacityOuter = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.05, 0.12],
  });
  const glowOpacityMid = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.09, 0.20],
  });
  const glowOpacityCore = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 0.30],
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.glowOuter, { opacity: glowOpacityOuter }]} />
      <Animated.View style={[styles.glowMid, { opacity: glowOpacityMid }]} />
      <Animated.View style={[styles.glowCore, { opacity: glowOpacityCore }]} />

      <View style={styles.centerBlock}>
        <Animated.View
          style={[
            styles.logoWrap,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}
        >
          <LinearGradient
            colors={[...GoldGradient] as readonly [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoBadge}
          >
            <Text style={styles.logoLetter}>LM</Text>
          </LinearGradient>
          <View style={styles.ringOuter} />
        </Animated.View>

        <View style={styles.textBlock}>
          <Animated.Text
            style={[
              styles.title,
              { opacity: titleOpacity, transform: [{ translateY: titleY }] },
            ]}
          >
            LUDUS AT HOME
          </Animated.Text>

          <Animated.Text
            style={[
              styles.subtitle,
              { opacity: subtitleOpacity, transform: [{ translateY: subtitleY }] },
            ]}
          >
            SCHOOL OF TRAINING
          </Animated.Text>

          <Animated.View
            style={[
              styles.taglineRow,
              { opacity: taglineOpacity, transform: [{ translateY: taglineY }] },
            ]}
          >
            <View style={styles.rule} />
            <Text style={styles.tagline}>32 minutes. 8 rounds. No excuses.</Text>
            <View style={styles.rule} />
          </Animated.View>
        </View>
      </View>

      <Animated.View
        style={[
          styles.buttonWrap,
          {
            opacity: buttonOpacity,
            transform: [{ translateY: buttonY }],
            paddingBottom: Math.max(insets.bottom, 16) + 32,
          },
        ]}
      >
        <Pressable
          onPress={handleEnter}
          style={({ pressed }) => [styles.cta, { opacity: pressed ? 0.82 : 1 }]}
        >
          <LinearGradient
            colors={[...GoldGradient] as readonly [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaLabel}>ENTER THE ARENA</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOuter: {
    position: 'absolute',
    width: GLOW_SIZE,
    height: GLOW_SIZE,
    borderRadius: GLOW_SIZE / 2,
    backgroundColor: Colors.arenaGold,
  },
  glowMid: {
    position: 'absolute',
    width: GLOW_SIZE * 0.62,
    height: GLOW_SIZE * 0.62,
    borderRadius: (GLOW_SIZE * 0.62) / 2,
    backgroundColor: Colors.arenaGold,
  },
  glowCore: {
    position: 'absolute',
    width: GLOW_SIZE * 0.36,
    height: GLOW_SIZE * 0.36,
    borderRadius: (GLOW_SIZE * 0.36) / 2,
    backgroundColor: Colors.championGold,
  },
  centerBlock: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 28,
    gap: 40,
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 110,
    height: 110,
  },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  logoLetter: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 30,
    letterSpacing: 2,
    color: Colors.arenaBlack,
  },
  ringOuter: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: 'rgba(200, 152, 60, 0.30)',
  },
  textBlock: {
    alignItems: 'center',
    width: '100%',
    gap: 10,
  },
  title: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 44,
    color: Colors.white,
    letterSpacing: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 13,
    color: Colors.arenaGold,
    letterSpacing: 6,
    textAlign: 'center',
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 6,
    gap: 12,
  },
  rule: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  tagline: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.stoneGrey,
    letterSpacing: 0.4,
  },
  buttonWrap: {
    position: 'absolute',
    bottom: 0,
    left: 28,
    right: 28,
  },
  cta: {
    borderRadius: 6,
    overflow: 'hidden',
  },
  ctaGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaLabel: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 17,
    letterSpacing: 4,
    color: Colors.arenaBlack,
  },
});
