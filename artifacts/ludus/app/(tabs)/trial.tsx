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
import { Colors } from '@/constants/colors';
import { useUser } from '@/context/UserContext';

const PERKS = [
  { icon: '⚡', title: 'UNLIMITED WORKOUTS', desc: 'Access every session, every day' },
  { icon: '🎯', title: 'AI-PERSONALIZED PLANS', desc: 'Adapts to your goals and progress' },
  { icon: '📊', title: 'PERFORMANCE TRACKING', desc: 'Watch your stats climb week over week' },
  { icon: '🏆', title: 'CHAMPION PROGRAMS', desc: 'Elite training methods, zero fluff' },
];

export default function TrialScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const badgePulse = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0.3)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === 'web' ? 60 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(badgePulse, { toValue: 1.04, duration: 1000, useNativeDriver: true }),
        Animated.timing(badgePulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, { toValue: 0.8, duration: 1500, useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 2200,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const name = profile?.name;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

          {/* Badge */}
          <View style={styles.badgeContainer}>
            <Animated.View style={[styles.badgeGlowRing, { opacity: glowOpacity }]} />
            <Animated.View style={[styles.badgeOuter, { transform: [{ scale: badgePulse }] }]}>
              <LinearGradient
                colors={['#ffc003', '#ffc003', '#ffc003']}
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
                style={styles.badgeInner}
              >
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

          <View style={styles.rule} />

          {/* Perks */}
          <View style={styles.perksList}>
            {PERKS.map((p, i) => (
              <Animated.View
                key={i}
                style={[
                  styles.perkRow,
                  {
                    opacity: fadeAnim,
                    transform: [{
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [24 + i * 8, 0],
                      }),
                    }],
                  },
                ]}
              >
                <View style={styles.perkIconWrap}>
                  <Text style={styles.perkEmoji}>{p.icon}</Text>
                </View>
                <View style={styles.perkText}>
                  <Text style={styles.perkTitle}>{p.title}</Text>
                  <Text style={styles.perkDesc}>{p.desc}</Text>
                </View>
                <View style={styles.checkCircle}>
                  <Text style={styles.checkMark}>✓</Text>
                </View>
              </Animated.View>
            ))}
          </View>

          {/* Pricing + CTA */}
          <Pressable
            onPress={() => router.replace('/home')}
            style={({ pressed }) => [styles.pricingCta, { opacity: pressed ? 0.88 : 1 }]}
          >
            <View style={styles.pricingBorder}>
              <Text style={styles.pricingFree}>FREE FOR 7 DAYS</Text>
              <Text style={styles.pricingAmount}>then $9.99 / month</Text>
              <Text style={styles.pricingNote}>No charge until your trial ends</Text>
            </View>
          </Pressable>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
  },

  /* Badge */
  badgeContainer: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  badgeGlowRing: {
    position: 'absolute',
    width: 158,
    height: 158,
    borderRadius: 79,
    borderWidth: 1,
    borderColor: '#ffc003',
    shadowColor: '#ffc003',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 18,
  },
  badgeOuter: {
    width: 130,
    height: 130,
    borderRadius: 65,
    overflow: 'hidden',
    shadowColor: '#ffc003',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 18,
  },
  badgeInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeNumber: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 56,
    color: '#0A0A0A',
    lineHeight: 58,
  },
  badgeLabel: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 10,
    letterSpacing: 3,
    color: '#0A0A0A',
    marginTop: -4,
  },

  /* Headline */
  headlineBlock: {
    alignItems: 'center',
    marginBottom: 14,
  },
  headlineName: {
    fontFamily: 'BarlowCondensed_400Regular',
    fontSize: 30,
    letterSpacing: 4,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 36,
  },
  headlineArena: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 46,
    letterSpacing: 5,
    color: '#ffc003',
    textAlign: 'center',
    lineHeight: 52,
  },
  subHeadline: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    letterSpacing: 1.5,
    color: '#6B6B6B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
  },
  rule: {
    width: '100%',
    height: 1,
    backgroundColor: '#2A2A2A',
    marginBottom: 28,
  },

  /* Perks */
  perksList: {
    width: '100%',
    gap: 12,
    marginBottom: 32,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141414',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#252525',
  },
  perkIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#1E1E1E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#2A2A2A',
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
    letterSpacing: 1.5,
    color: '#FFFFFF',
    marginBottom: 3,
  },
  perkDesc: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: '#6B6B6B',
    lineHeight: 16,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#ffc003',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  checkMark: {
    color: '#0A0A0A',
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 16,
  },

  /* Pricing CTA */
  pricingCta: {
    width: '100%',
    marginBottom: 16,
  },
  pricingBorder: {
    borderWidth: 1.5,
    borderColor: '#ffc003',
    borderRadius: 10,
    paddingVertical: 22,
    paddingHorizontal: 24,
    alignItems: 'center',
    backgroundColor: '#111111',
  },
  pricingFree: {
    fontFamily: 'BarlowCondensed_700Bold',
    fontSize: 22,
    letterSpacing: 3.5,
    color: '#ffc003',
    marginBottom: 6,
  },
  pricingAmount: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 6,
  },
  pricingNote: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: '#6B6B6B',
  },

  skipBtn: {
    paddingVertical: 10,
    marginBottom: 20,
  },
  skipText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: '#4A4A4A',
    textDecorationLine: 'underline',
    letterSpacing: 0.3,
  },
  legalText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    color: '#3A3A3A',
    textAlign: 'center',
    lineHeight: 16,
  },
});
