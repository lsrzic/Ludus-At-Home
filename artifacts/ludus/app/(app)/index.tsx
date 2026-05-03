import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '@/context/UserContext';
import { Typography } from '@/constants/typography';
import { Colors } from '@/constants/colors';
import { H_PAD, BTN_H, CARD_RADIUS } from '@/constants/spacing';

const { width, height } = Dimensions.get('window');

const LOGO_W = width * 0.64;

const PARTICLES = [
  { x: width * 0.22, startY: height * 0.72, size: 3.5 },
  { x: width * 0.55, startY: height * 0.68, size: 2.5 },
  { x: width * 0.78, startY: height * 0.75, size: 2 },
];

const easeOut = Easing.out(Easing.quad);

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const { profile, isLoading } = useUser();

  const bgScale = useRef(new Animated.Value(1.06)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.95)).current;
  const headlineOpacity = useRef(new Animated.Value(0)).current;
  const headlineX = useRef(new Animated.Value(-22)).current;
  const headlineShimmerX = useRef(new Animated.Value(-width * 0.6)).current;

  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaY = useRef(new Animated.Value(18)).current;

  const shimmerX = useRef(new Animated.Value(-200)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const pressOverlayAlpha = useRef(new Animated.Value(0)).current;

  // Chevron expand interaction
  const labelFade = useRef(new Animated.Value(1)).current;
  const labelX = useRef(new Animated.Value(0)).current;
  // chevronW is layout-based → useNativeDriver: false
  const chevronW = useRef(new Animated.Value(BTN_H - 12)).current;
  const measuredBtnWidth = useRef(0);
  const navigating = useRef(false);

  const particleY = useRef(PARTICLES.map(() => new Animated.Value(0))).current;
  const particleAlpha = useRef(PARTICLES.map(() => new Animated.Value(0))).current;

  const shimmerLoopRef = useRef<Animated.CompositeAnimation | null>(null);
  const particleLoopRefs = useRef<(Animated.CompositeAnimation | null)[]>([null, null, null]);
  const particleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    Animated.timing(bgOpacity, {
      toValue: 1, duration: 400, delay: 0, easing: easeOut, useNativeDriver: true,
    }).start();
    Animated.timing(bgScale, {
      toValue: 1.0, duration: 1800, delay: 0,
      easing: Easing.out(Easing.ease), useNativeDriver: true,
    }).start();

    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1, duration: 600, delay: 200, easing: easeOut, useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1, duration: 600, delay: 200,
        easing: Easing.out(Easing.back(1.04)), useNativeDriver: true,
      }),
    ]).start();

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

    particleTimerRef.current = setTimeout(() => {
      startParticles();
    }, 1200);

    return () => {
      shimmerLoopRef.current?.stop();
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

  function onBtnLayout(e: LayoutChangeEvent) {
    const w = e.nativeEvent.layout.width;
    if (w > 0) {
      measuredBtnWidth.current = w;
      chevronW.setValue(BTN_H - 12);
    }
  }

  function handleBtnPress() {
    if (isLoading || navigating.current) return;
    navigating.current = true;

    shimmerLoopRef.current?.stop();

    Animated.parallel([
      // Label slides left + fades
      Animated.timing(labelFade, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(labelX, {
        toValue: -24,
        duration: 300,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      // Chevron capsule expands to fill button
      Animated.timing(chevronW, {
        toValue: (measuredBtnWidth.current || 320) - 8,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      // Subtle button scale-in
      Animated.timing(pressScale, {
        toValue: 0.975,
        duration: 120,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      handleStart();
    });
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

      {/* Top vignette */}
      <LinearGradient
        colors={Colors.gradient.indexTopScrim}
        locations={[0, 0.16, 0.32, 0.52]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* Side vignette */}
      <LinearGradient
        colors={Colors.gradient.indexEdgeDim}
        locations={[0, 0.22, 0.78, 1.0]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* Bottom dark gradient */}
      <LinearGradient
        colors={Colors.gradient.indexBottomRise}
        locations={[0.38, 0.58, 0.76, 1.0]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* Ember particles */}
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

      {/* Logo */}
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
        <Image
          source={require('@/assets/images/ludus-logo.png')}
          style={styles.logoImage}
          contentFit="contain"
        />
      </Animated.View>

      {/* Lower section */}
      <View style={[styles.lowerSection, { paddingBottom: paddingBottom + 20 }]}>

        {/* Headline */}
        <View style={styles.headlineContainer}>
          <Animated.View
            style={{
              opacity: headlineOpacity,
              transform: [{ translateX: headlineX }],
            }}
          >
            <Text style={styles.headline}>{'FORGED\nIN IRON.'}</Text>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.headlineShimmerWrap,
              { transform: [{ translateX: headlineShimmerX }] },
            ]}
          >
            <LinearGradient
              colors={Colors.gradient.shimmerPulse}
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
            {/* Beveled glass border wrapper */}
            <View style={styles.ctaButtonBorder}>
              <Pressable
                onPress={handleBtnPress}
                style={styles.ctaButton}
                onLayout={onBtnLayout}
              >
                {/* Frosted glass base */}
                {Platform.OS !== 'web' ? (
                  <BlurView intensity={32} tint="dark" style={StyleSheet.absoluteFillObject} />
                ) : (
                  <View style={[StyleSheet.absoluteFillObject, { backgroundColor: Colors.depth.shadowDeep }]} />
                )}

                {/* Inner top-edge highlight stripe */}
                <View style={styles.ctaTopHighlight} pointerEvents="none">
                  <LinearGradient
                    colors={Colors.gradient.shimmerEdge}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                </View>

                {/* Label — fades + slides left on press */}
                <Animated.Text
                  style={[
                    styles.ctaLabel,
                    {
                      opacity: labelFade,
                      transform: [{ translateX: labelX }],
                    },
                  ]}
                >
                  BUILD MY PLAN
                </Animated.Text>

                {/* Expanding chevron capsule — right side, grows to full width */}
                <Animated.View
                  style={[styles.chevronCapsule, { width: chevronW }]}
                  pointerEvents="none"
                >
                  <Feather name="chevron-right" size={18} color={Colors.white} />
                </Animated.View>

                {/* Shimmer sweep */}
                <Animated.View
                  style={[styles.shimmerWrap, { transform: [{ translateX: shimmerX }] }]}
                  pointerEvents="none"
                >
                  <LinearGradient
                    colors={Colors.gradient.shimmerShort}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.shimmer}
                  />
                </Animated.View>

                {/* Press overlay */}
                <Animated.View
                  pointerEvents="none"
                  style={[styles.pressOverlay, { opacity: pressOverlayAlpha }]}
                />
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
    backgroundColor: Colors.arenaBlack,
  },

  particle: {
    position: 'absolute',
    backgroundColor: Colors.crimson,
  },

  logoBlock: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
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
    paddingHorizontal: H_PAD,
    gap: 18,
  },

  headlineContainer: {
    overflow: 'hidden',
  },
  headline: {
    ...Typography.display,
    color: Colors.white,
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
    backgroundColor: Colors.crimson,
    opacity: 0.6,
  },

  ctaButtonBorder: {
    width: '100%',
    borderRadius: CARD_RADIUS,
    borderWidth: 1.5,
    borderColor: Colors.glass.whiteMid,
    marginBottom: 12,
  },

  ctaButton: {
    width: '100%',
    height: BTN_H,
    overflow: 'hidden',
    borderRadius: CARD_RADIUS - 1,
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
    ...Typography.ctaLabelLarge,
    color: Colors.white,
  },

  chevronCapsule: {
    position: 'absolute',
    right: 4,
    top: 4,
    bottom: 4,
    borderRadius: CARD_RADIUS - 2,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pressOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glass.overlayLight,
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
    ...Typography.buttonSublabel,
    color: Colors.glass.whiteStrong,
  },
});
