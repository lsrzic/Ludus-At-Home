import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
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
import { Colors } from '@/constants/colors';
import { FontFamily, Typography } from '@/constants/typography';
import { useUser } from '@/context/UserContext';

const { width, height } = Dimensions.get('window');

const NUM_PARTICLES = 18;

function Particle({ delay, color }: { delay: number; color: string }) {
  const x = useRef(new Animated.Value(0)).current;
  const y = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;

  const angle = Math.random() * Math.PI * 2;
  const distance = 80 + Math.random() * 120;
  const size = 3 + Math.random() * 5;

  useEffect(() => {
    const run = () => {
      opacity.setValue(0);
      x.setValue(0);
      y.setValue(0);
      scale.setValue(0);

      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.timing(x, {
            toValue: Math.cos(angle) * distance,
            duration: 900,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(y, {
            toValue: Math.sin(angle) * distance,
            duration: 900,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start(() => {
        setTimeout(run, 1000 + Math.random() * 1500);
      });
    };
    run();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
        transform: [{ translateX: x }, { translateY: y }, { scale }],
      }}
    />
  );
}

function BurstParticle({ index, total }: { index: number; total: number }) {
  const x = useRef(new Animated.Value(0)).current;
  const y = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;

  const angle = (index / total) * Math.PI * 2;
  const distance = 100 + Math.random() * 80;
  const size = 4 + Math.random() * 6;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(x, {
        toValue: Math.cos(angle) * distance,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(y, {
        toValue: Math.sin(angle) * distance,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, { toValue: 0, duration: 800, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: Colors.crimson,
        opacity,
        transform: [{ translateX: x }, { translateY: y }, { scale }],
      }}
    />
  );
}

export default function PlanReadyScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const [phase, setPhase] = useState<'writing' | 'complete'>('writing');
  const [showBurst, setShowBurst] = useState(false);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const ringScaleAnim = useRef(new Animated.Value(1)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.6)).current;
  const subtitleAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;
  const dotAnim1 = useRef(new Animated.Value(0)).current;
  const dotAnim2 = useRef(new Animated.Value(0)).current;
  const dotAnim3 = useRef(new Animated.Value(0)).current;
  const outerRingAnim = useRef(new Animated.Value(0)).current;
  const innerGlowAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 1800, useNativeDriver: true, easing: Easing.linear })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(outerRingAnim, { toValue: 1, duration: 3200, useNativeDriver: true, easing: Easing.linear })
    ).start();

    const dotDelay = (i: number) => i * 250;
    const runDots = () => {
      [dotAnim1, dotAnim2, dotAnim3].forEach((d, i) => {
        Animated.loop(
          Animated.sequence([
            Animated.delay(dotDelay(i)),
            Animated.timing(d, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(d, { toValue: 0, duration: 400, useNativeDriver: true }),
            Animated.delay(400),
          ])
        ).start();
      });
    };
    runDots();

    const timer = setTimeout(() => {
      setShowBurst(true);
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();

      Animated.timing(ringScaleAnim, { toValue: 1.3, duration: 300, useNativeDriver: true }).start();

      setTimeout(() => {
        setPhase('complete');
        Animated.parallel([
          Animated.timing(titleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.spring(titleScale, { toValue: 1, useNativeDriver: true, tension: 100, friction: 8 }),
          Animated.timing(innerGlowAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ]).start(() => {
          Animated.timing(subtitleAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
          setTimeout(() => {
            Animated.timing(ctaAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
          }, 300);
        });
      }, 400);
    }, 3200);

    return () => clearTimeout(timer);
  }, []);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const outerSpin = outerRingAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });

  const name = profile?.name;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <Animated.View style={[styles.flash, { opacity: flashAnim }]} />

      <View style={styles.centerArea}>
        {phase === 'writing' && (
          <>
            <View style={styles.ringContainer}>
              <Animated.View style={[styles.outerRing, { transform: [{ rotate: outerSpin }] }]} />

              <Animated.View
                style={[
                  styles.ringWrapper,
                  { transform: [{ rotate: spin }, { scale: ringScaleAnim }] },
                ]}
              >
                <View style={styles.arcOuter} />
              </Animated.View>

              <View style={styles.ringCenter}>
                <View style={styles.iconInner}>
                  <Text style={styles.iconText}>⚡</Text>
                </View>
              </View>

              <View style={styles.particleOrigin}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <Particle
                    key={i}
                    delay={i * 180}
                    color={i % 2 === 0 ? Colors.crimson : '#7A1518'}
                  />
                ))}
              </View>
            </View>

            <View style={styles.textBlock}>
              <Animated.Text style={[styles.writingLabel, { transform: [{ scale: pulseAnim }] }]}>
                WRITING YOUR PLAN
              </Animated.Text>

              <View style={styles.dotsRow}>
                {[dotAnim1, dotAnim2, dotAnim3].map((d, i) => (
                  <Animated.View
                    key={i}
                    style={[styles.dot, { opacity: d, transform: [{ scale: d.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.4] }) }] }]}
                  />
                ))}
              </View>

              <Text style={styles.writingSub}>
                Calibrating your personalized training program
              </Text>
            </View>
          </>
        )}

        {phase === 'complete' && (
          <View style={styles.completeLayout}>
            <View style={styles.circleSection}>
              <Animated.View style={[styles.completeRingOuter, { opacity: innerGlowAnim }]} />
              <Animated.View style={[styles.completeRingMiddle, { opacity: innerGlowAnim }]} />

              {/* Crimson circle with logo */}
              <View style={styles.completeCircle}>
                <View style={styles.completeCircleFill}>
                  <Image
                    source={require('@/assets/images/ludus-logo.png')}
                    style={styles.logoImage}
                    contentFit="contain"
                  />
                </View>
              </View>

              {showBurst && (
                <View style={[styles.burstOrigin, { pointerEvents: 'none' }]}>
                  {Array.from({ length: 20 }).map((_, i) => (
                    <BurstParticle key={i} index={i} total={20} />
                  ))}
                </View>
              )}
            </View>

            <Animated.View style={[styles.completeTextBlock, { opacity: titleAnim, transform: [{ scale: titleScale }] }]}>
              <Text style={styles.completeLabel}>YOUR PLAN</Text>
              <Text style={styles.completeLabelBold}>IS COMPLETE</Text>
            </Animated.View>

            <Animated.Text style={[styles.completeSub, { opacity: subtitleAnim }]}>
              {name
                ? `${name}, your personalized arena is ready.\nTime to claim your edge.`
                : 'Your personalized arena is ready.\nTime to claim your edge.'}
            </Animated.Text>

            <Animated.View style={[styles.ctaBlock, { opacity: ctaAnim, transform: [{ translateY: ctaAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }]}>
              {/* Glass CTA button */}
              <Pressable
                onPress={() => router.replace('/trial')}
                style={({ pressed }) => [styles.ctaWrap, { transform: [{ scale: pressed ? 0.975 : 1 }] }]}
              >
                <View style={styles.ctaBody}>
                  {Platform.OS !== 'web' ? (
                    <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />
                  ) : (
                    <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(14,12,4,0.88)' }]} />
                  )}
                  <Text style={styles.ctaText}>CLAIM YOUR 7 DAYS FREE</Text>
                </View>
              </Pressable>

              <Pressable onPress={() => router.replace('/home')} style={styles.skipBtn}>
                <Text style={styles.skipText}>Skip for now</Text>
              </Pressable>
            </Animated.View>
          </View>
        )}
      </View>

      <View style={styles.cornerAccentTL} />
      <View style={styles.cornerAccentBR} />
    </View>
  );
}

const RING_SIZE = 180;
const COMPLETE_RING = 160;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.crimson,
    zIndex: 10,
    pointerEvents: 'none',
  },
  centerArea: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    width: '100%',
  },
  ringContainer: {
    width: RING_SIZE + 60,
    height: RING_SIZE + 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
  },
  outerRing: {
    position: 'absolute',
    width: RING_SIZE + 60,
    height: RING_SIZE + 60,
    borderRadius: (RING_SIZE + 60) / 2,
    borderWidth: 1,
    borderColor: 'rgba(168,124,40,0.35)',
    borderStyle: 'dashed',
    opacity: 1,
  },
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  arcOuter: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 4,
    borderColor: 'rgba(168,124,40,0.7)',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  ringCenter: {
    position: 'absolute',
    width: RING_SIZE - 40,
    height: RING_SIZE - 40,
    borderRadius: (RING_SIZE - 40) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.arenaBlack,
  },
  iconInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 40,
  },
  textBlock: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  writingLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 4,
    color: Colors.crimson,
    textAlign: 'center',
    marginBottom: 12,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.crimson,
  },
  writingSub: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 13,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  particleOrigin: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeLayout: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  circleSection: {
    width: COMPLETE_RING + 80,
    height: COMPLETE_RING + 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
  },
  completeRingOuter: {
    position: 'absolute',
    width: COMPLETE_RING + 80,
    height: COMPLETE_RING + 80,
    borderRadius: (COMPLETE_RING + 80) / 2,
    borderWidth: 1,
    borderColor: 'rgba(168,124,40,0.35)',
    opacity: 1,
  },
  completeRingMiddle: {
    position: 'absolute',
    width: COMPLETE_RING + 40,
    height: COMPLETE_RING + 40,
    borderRadius: (COMPLETE_RING + 40) / 2,
    borderWidth: 1.5,
    borderColor: 'rgba(168,124,40,0.55)',
    opacity: 1,
  },
  completeCircle: {
    width: COMPLETE_RING,
    height: COMPLETE_RING,
    borderRadius: COMPLETE_RING / 2,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(180,140,30,0.6)',
  },
  completeCircleFill: {
    flex: 1,
    backgroundColor: 'rgba(10,8,2,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoImage: {
    width: COMPLETE_RING * 0.65,
    height: COMPLETE_RING * 0.65 * 0.72,
  },
  burstOrigin: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeTextBlock: {
    alignItems: 'center',
    marginBottom: 16,
  },
  completeLabel: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 24,
    letterSpacing: 6,
    color: Colors.white,
    textAlign: 'center',
  },
  completeLabelBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 36,
    letterSpacing: 6,
    color: Colors.crimson,
    textAlign: 'center',
  },
  completeSub: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  ctaBlock: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },

  /* Glass CTA */
  ctaWrap: {
    width: '100%',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(180,140,30,0.6)',
    overflow: 'hidden',
  },
  ctaBody: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(14,12,4,0.82)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  ctaText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    letterSpacing: 3,
    color: '#C9A84C',
    textTransform: 'uppercase',
  },
  skipBtn: {
    paddingVertical: 8,
  },
  skipText: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 13,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    textDecorationLine: 'underline',
  },
  cornerAccentTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 60,
    height: 60,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: Colors.crimson,
    opacity: 0.3,
  },
  cornerAccentBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 60,
    height: 60,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: Colors.crimson,
    opacity: 0.3,
  },
});
