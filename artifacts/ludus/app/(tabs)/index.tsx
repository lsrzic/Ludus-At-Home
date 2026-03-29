import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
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
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { useUser } from '@/context/UserContext';

const { width, height } = Dimensions.get('window');

const GOLD = '#D4A84B';
const GOLD_LIGHT = '#E8C870';
const GOLD_MUTED = '#9A7A3A';
const BLACK = '#0A0A0A';

function LaurelWreath() {
  const cx = 30;
  const cy = 30;
  const r = 22;
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const leftAngles = [235, 213, 191, 169, 147, 125];
  const rightAngles = [-55, -33, -11, 11, 33, 55];

  const leftLeaves = leftAngles.map(a => ({
    a,
    x: cx + r * Math.cos(toRad(a)),
    y: cy + r * Math.sin(toRad(a)),
  }));
  const rightLeaves = rightAngles.map(a => ({
    a,
    x: cx + r * Math.cos(toRad(a)),
    y: cy + r * Math.sin(toRad(a)),
  }));

  return (
    <Svg width={60} height={60} viewBox="0 0 60 60">
      <Circle cx={30} cy={30} r={28} fill="rgba(0,0,0,0.55)" />
      <Circle cx={30} cy={30} r={27} stroke={GOLD} strokeWidth={0.6} fill="none" opacity={0.9} />
      <Circle cx={30} cy={30} r={23.5} stroke={GOLD} strokeWidth={0.3} fill="none" opacity={0.4} />

      {leftLeaves.map((leaf, i) => (
        <Ellipse
          key={`l${i}`}
          cx={leaf.x}
          cy={leaf.y}
          rx={4.8}
          ry={1.8}
          fill={GOLD}
          opacity={0.85}
          transform={`rotate(${leaf.a}, ${leaf.x}, ${leaf.y})`}
        />
      ))}

      {rightLeaves.map((leaf, i) => (
        <Ellipse
          key={`r${i}`}
          cx={leaf.x}
          cy={leaf.y}
          rx={4.8}
          ry={1.8}
          fill={GOLD}
          opacity={0.85}
          transform={`rotate(${leaf.a}, ${leaf.x}, ${leaf.y})`}
        />
      ))}

      <Circle cx={30} cy={57} r={1.4} fill={GOLD} opacity={0.7} />
      <Circle cx={26.5} cy={55.5} r={0.9} fill={GOLD} opacity={0.5} />
      <Circle cx={33.5} cy={55.5} r={0.9} fill={GOLD} opacity={0.5} />
    </Svg>
  );
}

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const { profile, isLoading } = useUser();

  const bgOpacity = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoY = useRef(new Animated.Value(-10)).current;
  const headlineOpacity = useRef(new Animated.Value(0)).current;
  const headlineY = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    const fadeVal = (val: Animated.Value, toValue: number, delay: number, duration = 500) =>
      Animated.timing(val, {
        toValue,
        duration,
        delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      });

    Animated.sequence([
      fadeVal(bgOpacity, 1, 0, 700),
    ]).start();

    Animated.parallel([
      fadeVal(logoOpacity, 1, 400, 550),
      fadeVal(logoY, 0, 400, 550),
    ]).start();

    Animated.parallel([
      fadeVal(headlineOpacity, 1, 900, 500),
      fadeVal(headlineY, 0, 900, 500),
    ]).start();

    Animated.parallel([
      fadeVal(ctaOpacity, 1, 1350, 600),
      fadeVal(ctaY, 0, 1350, 600),
    ]).start();
  }, []);

  function handleStart() {
    if (isLoading) return;
    if (profile?.onboardingComplete) {
      router.replace('/home');
    } else {
      router.replace('/onboarding');
    }
  }

  function handleLogin() {
    if (isLoading) return;
    router.replace('/home');
  }

  const paddingTop = Math.max(insets.top, 20);
  const paddingBottom = Math.max(insets.bottom, 16);

  return (
    <View style={styles.root}>
      <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: bgOpacity }]}>
        <Image
          source={require('@/assets/images/hero-weights.png')}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
          contentPosition="center"
        />
      </Animated.View>

      <LinearGradient
        colors={['transparent', 'rgba(10,10,10,0.6)', 'rgba(10,10,10,0.92)', BLACK]}
        locations={[0.3, 0.55, 0.72, 1]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      <Animated.View
        style={[
          styles.logoBlock,
          {
            paddingTop: paddingTop + 8,
            opacity: logoOpacity,
            transform: [{ translateY: logoY }],
          },
        ]}
      >
        <View style={styles.wreathRow}>
          <LaurelWreath />
          <View style={styles.logoTextCol}>
            <Text style={styles.logoName}>LUDUS MAGNUS</Text>
            <Text style={styles.logoTagline}>SCHOOL OF TRAINING</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.headlineBlock,
          {
            opacity: headlineOpacity,
            transform: [{ translateY: headlineY }],
          },
        ]}
      >
        <Text style={styles.headline}>FORGED{'\n'}IN IRON.</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.ctaBlock,
          {
            paddingBottom: paddingBottom + 28,
            opacity: ctaOpacity,
            transform: [{ translateY: ctaY }],
          },
        ]}
      >
        <Pressable
          onPress={handleStart}
          style={({ pressed }) => [styles.ctaButton, { opacity: pressed ? 0.84 : 1 }]}
        >
          <LinearGradient
            colors={[GOLD_LIGHT, GOLD]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaLabel}>GET STARTED</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={handleLogin}
          style={({ pressed }) => [styles.loginWrap, { opacity: pressed ? 0.65 : 1 }]}
        >
          <Text style={styles.loginLabel}>Log In</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BLACK,
  },
  logoBlock: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 0,
  },
  wreathRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoTextCol: {
    gap: 1,
  },
  logoName: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    color: GOLD,
    letterSpacing: 3,
  },
  logoTagline: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 9,
    color: GOLD_MUTED,
    letterSpacing: 2.5,
  },
  headlineBlock: {
    position: 'absolute',
    bottom: height * 0.28,
    left: 28,
    right: 28,
  },
  headline: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 62,
    color: '#FFFFFF',
    letterSpacing: 2,
    lineHeight: 66,
    fontStyle: 'italic',
  },
  ctaBlock: {
    position: 'absolute',
    bottom: 0,
    left: 28,
    right: 28,
    alignItems: 'center',
    gap: 16,
  },
  ctaButton: {
    width: '100%',
    borderRadius: 50,
    overflow: 'hidden',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 50,
  },
  ctaLabel: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    letterSpacing: 4,
    color: '#1A1000',
  },
  loginWrap: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  loginLabel: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 14,
    color: GOLD_MUTED,
    letterSpacing: 3,
  },
});
