import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '@/context/UserContext';
import { FontFamily } from '@/constants/typography';

const { width, height } = Dimensions.get('window');

const GOLD = '#ffc003';
const GOLD_MUTED = '#cc9a00';
const BLACK = '#0A0A0A';

const LOGO_W = width * 0.64;
const GLOW_Y = height * 0.65;
const BTN_H = 60;

const PARTICLES = [
  { x: width * 0.22, startY: height * 0.72, size: 3.5 },
  { x: width * 0.55, startY: height * 0.68, size: 2.5 },
  { x: width * 0.78, startY: height * 0.75, size: 2 },
];

const easeOut = Easing.out(Easing.quad);

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const { profile, isLoading } = useUser();

  // All animated values use transform/opacity only → useNativeDriver: true
  const bgScale = useRef(new Animated.Value(1.06)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.95)).current;
  const logoGlowAlpha = useRef(new Animated.Value(0)).current;

  const headlineOpacity = useRef(new Animated.Value(0)).current;
  const headlineX = useRef(new Animated.Value(-22)).current;
  // Headline sheen: starts off-screen left, sweeps right once via translateX
  const headlineShimmerX = useRef(new Animated.Value(-width * 0.6)).current;

  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaY = useRef(new Animated.Value(18)).current;

  // Button shimmer: animated via translateX (not left)
  const shimmerX = useRef(new Animated.Value(-200)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  // Press brightness: white overlay opacity tied to press state
  const pressOverlayAlpha = useRef(new Animated.Value(0)).current;

  const particleY = useRef(PARTICLES.map(() => new Animated.Value(0))).current;
  const particleAlpha = useRef(PARTICLES.map(() => new Animated.Value(0))).current;

  const shimmerLoopRef = useRef<Animated.CompositeAnimation | null>(null);
  const logoGlowLoopRef = useRef<Animated.CompositeAnimation | null>(null);
  const particleLoopRefs = useRef<(Animated.CompositeAnimation | null)[]>([null, null, null]);
  const particleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Background: 0–400ms
    Animated.timing(bgOpacity, {
      toValue: 1, duration: 400, delay: 0, easing: easeOut, useNativeDriver: true,
    }).start();
    Animated.timing(bgScale, {
      toValue: 1.0, duration: 1800, delay: 0,
      easing: Easing.out(Easing.ease), useNativeDriver: true,
    }).start();

    // Logo: 200–800ms
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1, duration: 600, delay: 200, easing: easeOut, useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1, duration: 600, delay: 200,
        easing: Easing.out(Easing.back(1.04)), useNativeDriver: true,
      }),
    ]).start(() => {
      startLogoGlowPulse();
    });

    // Headline: 600–1200ms
    Animated.parallel([
      Animated.timing(headlineOpacity, {
        toValue: 1, duration: 600, delay: 600, easing: easeOut, useNativeDriver: true,
      }),
      Animated.timing(headlineX, {
        toValue: 0, duration: 600, delay: 600, easing: easeOut, useNativeDriver: true,
      }),
    ]).start(() => {
      startHeadlineShimmer();
    });

    // Button: 1000–1400ms
    Animated.parallel([
      Animated.timing(ctaOpacity, {
        toValue: 1, duration: 400, delay: 1000, easing: easeOut, useNativeDriver: true,
      }),
      Animated.timing(ctaY, {
        toValue: 0, duration: 400, delay: 1000, easing: easeOut, useNativeDriver: true,
      }),
    ]).start(() => {
      startShimmer();
    });

    // Particles: begin ambient drift at 1200ms
    particleTimerRef.current = setTimeout(() => {
      startParticles();
    }, 1200);

    return () => {
      shimmerLoopRef.current?.stop();
      logoGlowLoopRef.current?.stop();
      particleLoopRefs.current.forEach(r => r?.stop());
      if (particleTimerRef.current) clearTimeout(particleTimerRef.current);
    };
  }, []);

  function startHeadlineShimmer() {
    headlineShimmerX.setValue(-width * 0.6);
    Animated.timing(headlineShimmerX, {
      toValue: width * 1.1,
      duration: 950,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }

  function startShimmer() {
    shimmerX.setValue(-200);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerX, {
          toValue: width + 100,
          duration: 1600,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(2400),
      ])
    );
    shimmerLoopRef.current = loop;
    loop.start();
  }

  function startLogoGlowPulse() {
    // Faint amber oscillation: 2–4% opacity range as specified in brief
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(logoGlowAlpha, {
          toValue: 0.04, duration: 1800,
          easing: Easing.inOut(Easing.sin), useNativeDriver: true,
        }),
        Animated.timing(logoGlowAlpha, {
          toValue: 0.02, duration: 1800,
          easing: Easing.inOut(Easing.sin), useNativeDriver: true,
        }),
      ])
    );
    logoGlowLoopRef.current = loop;
    loop.start();
  }

  function startParticles() {
    const staggerDelays = [0, 900, 1800];

    PARTICLES.forEach((_, i) => {
      particleY[i].setValue(0);
      particleAlpha[i].setValue(0);

      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(staggerDelays[i]),
          Animated.parallel([
            Animated.timing(particleY[i], {
              toValue: -100, duration: 4500,
              easing: Easing.linear, useNativeDriver: true,
            }),
            Animated.sequence([
              Animated.timing(particleAlpha[i], {
                toValue: 0.55, duration: 700,
                easing: easeOut, useNativeDriver: true,
              }),
              Animated.timing(particleAlpha[i], {
                toValue: 0, duration: 3800,
                easing: Easing.linear, useNativeDriver: true,
              }),
            ]),
          ]),
          Animated.timing(particleY[i], {
            toValue: 0, duration: 0, useNativeDriver: true,
          }),
        ])
      );
      particleLoopRefs.current[i] = loop;
      loop.start();
    });
  }

  function handlePressIn() {
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 40,
        bounciness: 0,
      }),
      Animated.timing(pressOverlayAlpha, {
        toValue: 0.4,
        duration: 80,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }

  function handlePressOut() {
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 1.0,
        useNativeDriver: true,
        speed: 20,
        bounciness: 4,
      }),
      Animated.timing(pressOverlayAlpha, {
        toValue: 0,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }

  function handleStart() {
    if (isLoading) return;
    router.replace('/onboarding');
  }

  function handleLogin() {
    if (isLoading) return;
    router.replace('/home');
  }

  const paddingTop = Math.max(insets.top, 24);
  const paddingBottom = Math.max(insets.bottom, 16);

  return (
    <View style={styles.root}>

      {/* Hero photo with Ken Burns zoom-out */}
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          { opacity: bgOpacity, transform: [{ scale: bgScale }] },
        ]}
      >
        <Image
          source={require('@/assets/images/hero-weights.png')}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
          contentPosition="center"
        />
      </Animated.View>

      {/* Top vignette: black → transparent */}
      <LinearGradient
        colors={[BLACK, 'rgba(10,10,10,0.88)', 'rgba(10,10,10,0.28)', 'transparent']}
        locations={[0, 0.16, 0.32, 0.52]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* Side vignette: cinematic edge darkening */}
      <LinearGradient
        colors={['rgba(10,10,10,0.60)', 'transparent', 'transparent', 'rgba(10,10,10,0.60)']}
        locations={[0, 0.22, 0.78, 1.0]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* Forge-fire radial ambient glow centered at ~65% height */}
      <View style={styles.forgeGlowOuter} pointerEvents="none" />
      <View style={styles.forgeGlowMid} pointerEvents="none" />
      <View style={styles.forgeGlowCore} pointerEvents="none" />

      {/* Bottom forge-fire gradient */}
      <LinearGradient
        colors={['transparent', 'rgba(38,17,2,0.52)', 'rgba(14,5,0,0.91)', BLACK]}
        locations={[0.38, 0.58, 0.76, 1.0]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* Ember particles: slow upward drift */}
      {PARTICLES.map((cfg, i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={[
            styles.particle,
            {
              width: cfg.size,
              height: cfg.size,
              borderRadius: cfg.size / 2,
              left: cfg.x,
              top: cfg.startY,
              opacity: particleAlpha[i],
              transform: [{ translateY: particleY[i] }],
            },
          ]}
        />
      ))}

      {/* Logo centered in upper third */}
      <Animated.View
        style={[
          styles.logoBlock,
          {
            top: paddingTop + 16,
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        {/* Faint golden glow pulse behind logo — 2–4% opacity oscillation */}
        <Animated.View
          style={[styles.logoGlow, { opacity: logoGlowAlpha }]}
          pointerEvents="none"
        />
        <Image
          source={require('@/assets/images/ludus-logo.png')}
          style={styles.logoImage}
          contentFit="contain"
        />
      </Animated.View>

      {/* Lower section: headline + separator + CTA */}
      <View style={[styles.lowerSection, { paddingBottom: paddingBottom + 20 }]}>

        {/* Headline with metallic sheen overlay */}
        <View style={styles.headlineContainer}>
          <Animated.View
            style={{
              opacity: headlineOpacity,
              transform: [{ translateX: headlineX }],
            }}
          >
            <Text style={styles.headline}>{'FORGED\nIN IRON.'}</Text>
          </Animated.View>

          {/* One-shot metallic sheen sweep via translateX */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.headlineShimmerWrap,
              { transform: [{ translateX: headlineShimmerX }] },
            ]}
          >
            <LinearGradient
              colors={[
                'rgba(255,230,140,0)',
                'rgba(255,230,140,0.18)',
                'rgba(255,255,255,0.28)',
                'rgba(255,230,140,0.18)',
                'rgba(255,230,140,0)',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.headlineShimmer}
            />
          </Animated.View>
        </View>

        <Animated.View style={[styles.goldRule, { opacity: headlineOpacity }]} />

        <Animated.View
          style={{
            opacity: ctaOpacity,
            transform: [{ translateY: ctaY }],
          }}
        >
          <Animated.View style={{ transform: [{ scale: pressScale }] }}>
            {/* Glow shadow behind the button */}
            <View style={styles.ctaGlowShadow} pointerEvents="none" />
            {/* Beveled glass border wrapper */}
            <View style={styles.ctaButtonBorder}>
              <Pressable
                onPress={handleStart}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={styles.ctaButton}
              >
                {/* Frosted glass base */}
                {Platform.OS !== 'web' ? (
                  <BlurView intensity={24} tint="dark" style={StyleSheet.absoluteFillObject} />
                ) : (
                  <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(18,12,0,0.90)' }]} />
                )}

                {/* Gold tint layer */}
                <View
                  pointerEvents="none"
                  style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(255,192,3,0.16)' }]}
                />

                {/* Inner top-edge highlight stripe */}
                <View style={styles.ctaTopHighlight} pointerEvents="none">
                  <LinearGradient
                    colors={['rgba(255,255,255,0.28)', 'rgba(255,255,255,0.0)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                </View>

                <Text style={styles.ctaLabel}>GET STARTED</Text>

                {/* Brightness dim overlay: appears on press (sinking effect) */}
                <Animated.View
                  pointerEvents="none"
                  style={[styles.pressOverlay, { opacity: pressOverlayAlpha }]}
                />

                {/* Shimmer sweep: gold tint (preserved from original) */}
                <Animated.View
                  style={[styles.shimmerWrap, { transform: [{ translateX: shimmerX }] }]}
                  pointerEvents="none"
                >
                  <LinearGradient
                    colors={[
                      'rgba(212,168,75,0)',
                      'rgba(212,168,75,0.22)',
                      'rgba(212,168,75,0)',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.shimmer}
                  />
                </Animated.View>
              </Pressable>
            </View>
          </Animated.View>

          <Pressable
            onPress={handleLogin}
            style={({ pressed }) => [styles.loginWrap, { opacity: pressed ? 0.65 : 1 }]}
          >
            <Text style={styles.loginLabel}>Log In</Text>
          </Pressable>
        </Animated.View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BLACK,
  },

  particle: {
    position: 'absolute',
    backgroundColor: '#ffc003',
  },

  forgeGlowOuter: {
    position: 'absolute',
    width: width * 1.4,
    height: width * 1.4,
    borderRadius: width * 0.7,
    backgroundColor: 'rgba(255, 192, 3, 0.05)',
    top: GLOW_Y - width * 0.7,
    left: -width * 0.2,
  },
  forgeGlowMid: {
    position: 'absolute',
    width: width * 0.85,
    height: width * 0.85,
    borderRadius: width * 0.425,
    backgroundColor: 'rgba(255, 192, 3, 0.06)',
    top: GLOW_Y - width * 0.425,
    left: width * 0.075,
  },
  forgeGlowCore: {
    position: 'absolute',
    width: width * 0.44,
    height: width * 0.44,
    borderRadius: width * 0.22,
    backgroundColor: 'rgba(255, 192, 3, 0.05)',
    top: GLOW_Y - width * 0.22,
    left: width * 0.28,
  },

  logoBlock: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  logoGlow: {
    position: 'absolute',
    width: LOGO_W * 0.85,
    height: LOGO_W * 0.85,
    borderRadius: LOGO_W * 0.425,
    backgroundColor: '#C8841A',
    alignSelf: 'center',
    top: LOGO_W * 0.075,
  },
  logoImage: {
    width: LOGO_W,
    height: LOGO_W,
  },

  lowerSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 28,
    gap: 18,
  },

  headlineContainer: {
    overflow: 'hidden',
  },
  headline: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 74,
    color: '#FFFFFF',
    letterSpacing: 1.2,
    lineHeight: 76,
    fontStyle: 'italic',
  },
  headlineShimmerWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 120,
  },
  headlineShimmer: {
    flex: 1,
  },

  goldRule: {
    height: 1,
    backgroundColor: GOLD,
    opacity: 0.5,
  },

  ctaGlowShadow: {
    position: 'absolute',
    top: 4,
    left: 0,
    right: 0,
    bottom: -8,
    borderRadius: 6,
    shadowColor: '#ffc003',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 12,
  },

  ctaButtonBorder: {
    width: '100%',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,192,3,0.60)',
    marginBottom: 12,
  },

  ctaButton: {
    width: '100%',
    height: BTN_H,
    overflow: 'hidden',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },

  ctaTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 16,
  },

  ctaLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 17,
    letterSpacing: 4,
    color: '#ffc003',
  },

  pressOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },

  shimmerWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 80,
  },
  shimmer: {
    flex: 1,
  },

  loginWrap: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'center',
  },
  loginLabel: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 14,
    color: GOLD_MUTED,
    letterSpacing: 0.5,
  },
});
