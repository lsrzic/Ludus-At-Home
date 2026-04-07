import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '@/context/UserContext';

const PERKS = [
  { icon: '⚡', title: 'UNLIMITED WORKOUTS', desc: 'Access every session, every day' },
  { icon: '🎯', title: 'AI-PERSONALIZED PLANS', desc: 'Adapts to your goals and progress' },
  { icon: '📊', title: 'PERFORMANCE TRACKING', desc: 'Watch your stats climb week over week' },
  { icon: '🏆', title: 'CHAMPION PROGRAMS', desc: 'Elite training methods, zero fluff' },
];

const IS_WEB = Platform.OS === 'web';

export default function TrialScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const badgePulse = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0.3)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  const topPad = IS_WEB ? 60 : insets.top;
  const botPad = IS_WEB ? 34 : insets.bottom;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(badgePulse, { toValue: 1.06, duration: 1200, useNativeDriver: true }),
        Animated.timing(badgePulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, { toValue: 0.9, duration: 1600, useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 0.25, duration: 1600, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 2400,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const name = profile?.name;

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-160, 160],
  });

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>

      {/* Background gradient */}
      <LinearGradient
        colors={['#000000', '#08091A', '#0B0C1E', '#050505']}
        locations={[0, 0.35, 0.65, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Ambient gold glow top */}
      <Animated.View
        style={[
          styles.ambientBlob,
          styles.ambientGold,
          { opacity: glowOpacity, pointerEvents: 'none' },
        ]}
      />

      {/* Ambient violet glow mid */}
      <View
        style={[styles.ambientBlob, styles.ambientViolet, { pointerEvents: 'none' }]}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

          {/* Badge */}
          <View style={styles.badgeContainer}>
            {/* Outer pulsing glow ring */}
            <Animated.View style={[styles.badgeGlowRing, { opacity: glowOpacity }]} />
            <Animated.View style={[styles.badgeGlowRingOuter, { opacity: glowOpacity }]} />

            <Animated.View style={[styles.badgeOuter, { transform: [{ scale: badgePulse }] }]}>
              {/* Frosted gold gradient shell */}
              <LinearGradient
                colors={['rgba(255,200,0,0.55)', 'rgba(255,160,0,0.75)', 'rgba(200,110,0,0.65)']}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.badgeGradient}
              >
                {/* Inner shimmer highlight */}
                <Animated.View
                  style={[
                    styles.badgeShimmer,
                    { transform: [{ translateX: shimmerTranslate }, { rotate: '35deg' }] },
                  ]}
                />
                <Text style={styles.badgeNumber}>7</Text>
                <Text style={styles.badgeLabel}>DAYS FREE</Text>
              </LinearGradient>
            </Animated.View>
          </View>

          {/* Headline */}
          <View style={styles.headlineBlock}>
            <Text style={styles.headlineName}>
              {name ? `${name.toUpperCase()}, ENTER` : 'ENTER'}
            </Text>
            <Text style={styles.headlineArena}>THE ARENA</Text>
          </View>

          <Text style={styles.subHeadline}>
            START FREE. TRAIN LIKE A CHAMPION.{'\n'}CANCEL ANYTIME.
          </Text>

          {/* Thin gold line divider */}
          <LinearGradient
            colors={['transparent', 'rgba(255,192,3,0.45)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.rule}
          />

          {/* Perks */}
          <View style={styles.perksList}>
            {PERKS.map((p, i) => (
              <Animated.View
                key={i}
                style={[
                  {
                    opacity: fadeAnim,
                    transform: [{
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [28 + i * 10, 0],
                      }),
                    }],
                  },
                ]}
              >
                <PerkCard perk={p} />
              </Animated.View>
            ))}
          </View>

          {/* Pricing + CTA */}
          <PricingBlock onPress={() => router.replace('/home')} shimmerAnim={shimmerAnim} />

          <Pressable onPress={() => router.replace('/home')} style={styles.skipBtn}>
            <Text style={styles.skipText}>No thanks, continue without trial</Text>
          </Pressable>

          <Text style={styles.legalText}>
            Subscription renews automatically. Cancel anytime.{'\n'}By continuing you agree to our Terms of Service.
          </Text>

        </Animated.View>
      </ScrollView>
    </View>
  );
}

function PerkCard({ perk }: { perk: (typeof PERKS)[0] }) {
  if (!IS_WEB) {
    return (
      <BlurView intensity={18} tint="dark" style={styles.perkRow}>
        <LinearGradient
          colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.01)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.perkTopEdge} />
        <PerkRowContent perk={perk} />
      </BlurView>
    );
  }
  return (
    <View style={[styles.perkRow, styles.perkRowWeb]}>
      <View style={styles.perkTopEdge} />
      <PerkRowContent perk={perk} />
    </View>
  );
}

function PerkRowContent({ perk }: { perk: (typeof PERKS)[0] }) {
  return (
    <>
      <View style={styles.perkIconWrap}>
        <Text style={styles.perkEmoji}>{perk.icon}</Text>
      </View>
      <View style={styles.perkText}>
        <Text style={styles.perkTitle}>{perk.title}</Text>
        <Text style={styles.perkDesc}>{perk.desc}</Text>
      </View>
      <View style={styles.checkCircle}>
        <LinearGradient
          colors={['#FFD700', '#FFA500']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.checkGradient}
        >
          <Text style={styles.checkMark}>✓</Text>
        </LinearGradient>
      </View>
    </>
  );
}

function PricingBlock({
  onPress,
  shimmerAnim,
}: {
  onPress: () => void;
  shimmerAnim: Animated.Value;
}) {
  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-300, 300],
  });

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pricingCta, { opacity: pressed ? 0.85 : 1 }]}
    >
      {/* Gold shimmer gradient border wrapper */}
      <LinearGradient
        colors={['#C8860A', '#FFD700', '#FFA500', '#C8860A', '#FFD700']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.pricingBorderWrapper}
      >
        {IS_WEB ? (
          <View style={[styles.pricingInner, styles.pricingInnerWeb]}>
            <PricingContent shimmerTranslate={shimmerTranslate} />
          </View>
        ) : (
          <BlurView intensity={22} tint="dark" style={styles.pricingInner}>
            <LinearGradient
              colors={['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.4)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            <PricingContent shimmerTranslate={shimmerTranslate} />
          </BlurView>
        )}
      </LinearGradient>
    </Pressable>
  );
}

function PricingContent({ shimmerTranslate }: { shimmerTranslate: Animated.AnimatedInterpolation<string | number> }) {
  return (
    <View style={styles.pricingContent}>
      <Animated.View
        style={[
          styles.pricingShimmer,
          { transform: [{ translateX: shimmerTranslate }, { rotate: '20deg' }] },
        ]}
      />
      <Text style={styles.pricingFree}>FREE FOR 7 DAYS</Text>
      <Text style={styles.pricingAmount}>then $9.99 / month</Text>
      <Text style={styles.pricingNote}>No charge until your trial ends</Text>

      <LinearGradient
        colors={['#FFD700', '#FFA500']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.ctaButton}
      >
        <Text style={styles.ctaButtonText}>START FREE TRIAL</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 36,
  },

  /* Ambient background blobs */
  ambientBlob: {
    position: 'absolute',
    borderRadius: 9999,
  },
  ambientGold: {
    width: 340,
    height: 340,
    top: -80,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -170,
    backgroundColor: 'rgba(255,180,0,0.08)',
    shadowColor: '#FFB800',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 90,
  },
  ambientViolet: {
    width: 280,
    height: 280,
    top: '45%',
    left: '50%',
    marginLeft: -140,
    backgroundColor: 'rgba(80,40,180,0.06)',
    shadowColor: '#5028B4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 80,
    opacity: 0.7,
  },

  /* Badge */
  badgeContainer: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  badgeGlowRing: {
    position: 'absolute',
    width: 168,
    height: 168,
    borderRadius: 84,
    borderWidth: 1.5,
    borderColor: 'rgba(255,192,3,0.9)',
    shadowColor: '#FFC003',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
  },
  badgeGlowRingOuter: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 0.5,
    borderColor: 'rgba(255,192,3,0.3)',
    shadowColor: '#FFC003',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
  },
  badgeOuter: {
    width: 138,
    height: 138,
    borderRadius: 69,
    overflow: 'hidden',
    shadowColor: '#FFC003',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.7,
    shadowRadius: 20,
    elevation: 20,
  },
  badgeGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badgeShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 60,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  badgeNumber: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 60,
    color: '#0A0600',
    lineHeight: 62,
  },
  badgeLabel: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 11,
    letterSpacing: 3,
    color: '#0A0600',
    marginTop: -4,
  },

  /* Headline */
  headlineBlock: {
    alignItems: 'center',
    marginBottom: 14,
  },
  headlineName: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 28,
    letterSpacing: 5,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 34,
  },
  headlineArena: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 52,
    letterSpacing: 6,
    color: '#FFC003',
    textAlign: 'center',
    lineHeight: 56,
    textShadowColor: 'rgba(255,192,3,0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  subHeadline: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 26,
    textTransform: 'uppercase',
  },
  rule: {
    width: '90%',
    height: 1,
    marginBottom: 26,
  },

  /* Perks */
  perksList: {
    width: '100%',
    gap: 10,
    marginBottom: 30,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    position: 'relative',
  },
  perkRowWeb: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  perkTopEdge: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 1,
  },
  perkIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(255,192,3,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,192,3,0.18)',
  },
  perkEmoji: {
    fontSize: 20,
  },
  perkText: {
    flex: 1,
  },
  perkTitle: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 13,
    letterSpacing: 2,
    color: '#FFFFFF',
    marginBottom: 3,
  },
  perkDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 17,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
    marginLeft: 10,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },
  checkGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#0A0600',
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 16,
  },

  /* Pricing CTA */
  pricingCta: {
    width: '100%',
    marginBottom: 16,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 10,
  },
  pricingBorderWrapper: {
    borderRadius: 16,
    padding: 1.5,
  },
  pricingInner: {
    borderRadius: 15,
    overflow: 'hidden',
    position: 'relative',
  },
  pricingInnerWeb: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  pricingShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: 'rgba(255,215,0,0.07)',
  },
  pricingContent: {
    paddingVertical: 22,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  pricingFree: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 26,
    letterSpacing: 4,
    color: '#FFD700',
    marginBottom: 6,
    textShadowColor: 'rgba(255,215,0,0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  pricingAmount: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 5,
    letterSpacing: 0.3,
  },
  pricingNote: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    marginBottom: 20,
    letterSpacing: 0.2,
  },
  ctaButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  ctaButtonText: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 18,
    letterSpacing: 3,
    color: '#0A0600',
  },

  /* Skip */
  skipBtn: {
    paddingVertical: 10,
    marginBottom: 18,
  },
  skipText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.25)',
    letterSpacing: 0.3,
    textDecorationLine: 'underline',
    textDecorationColor: 'rgba(255,255,255,0.15)',
  },

  /* Legal */
  legalText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.18)',
    textAlign: 'center',
    lineHeight: 16,
    letterSpacing: 0.2,
  },
});
