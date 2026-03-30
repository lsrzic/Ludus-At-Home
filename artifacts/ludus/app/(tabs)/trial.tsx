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
  { icon: '⚡', title: 'Unlimited Workouts', desc: 'Access every session, every day' },
  { icon: '🎯', title: 'AI-Personalized Plans', desc: 'Adapts to your goals and progress' },
  { icon: '📊', title: 'Performance Tracking', desc: 'Watch your stats climb week over week' },
  { icon: '🏆', title: 'Champion Programs', desc: 'Elite training methods, zero fluff' },
];

export default function TrialScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const badgePulse = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.4)).current;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(badgePulse, { toValue: 1.05, duration: 900, useNativeDriver: true }),
        Animated.timing(badgePulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.4, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const name = profile?.name;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      <View style={styles.cornerAccentTL} />
      <View style={styles.cornerAccentBR} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Animated.View style={[styles.trialBadge, { transform: [{ scale: badgePulse }] }]}>
            <LinearGradient
              colors={['#FFE08A', '#E8C870', '#C8983C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.badgeGradient}
            >
              <Text style={styles.badgeDays}>7</Text>
              <Text style={styles.badgeLabel}>DAYS FREE</Text>
            </LinearGradient>
          </Animated.View>

          <Animated.View style={[styles.glowRing, { opacity: glowAnim }]} />

          <Text style={styles.headline}>
            {name ? `${name}, enter` : 'Enter'}{'\n'}
            <Text style={styles.headlineGold}>THE ARENA</Text>
          </Text>

          <Text style={styles.subHeadline}>
            Start free. Train like a champion.{'\n'}Cancel anytime.
          </Text>

          <View style={styles.divider} />

          <View style={styles.perksList}>
            {PERKS.map((p, i) => (
              <Animated.View
                key={i}
                style={[
                  styles.perkRow,
                  {
                    opacity: fadeAnim,
                    transform: [{
                      translateX: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [30 + i * 10, 0],
                      }),
                    }],
                  },
                ]}
              >
                <View style={styles.perkIcon}>
                  <Text style={styles.perkEmoji}>{p.icon}</Text>
                </View>
                <View style={styles.perkText}>
                  <Text style={styles.perkTitle}>{p.title}</Text>
                  <Text style={styles.perkDesc}>{p.desc}</Text>
                </View>
                <View style={styles.perkCheck}>
                  <Text style={styles.checkTick}>✓</Text>
                </View>
              </Animated.View>
            ))}
          </View>

          <View style={styles.pricingCard}>
            <Text style={styles.pricingFree}>FREE for 7 days</Text>
            <Text style={styles.pricingThen}>then $9.99 / month</Text>
            <Text style={styles.pricingNote}>No charge until your trial ends</Text>
          </View>

          <Pressable
            onPress={() => router.replace('/home')}
            style={({ pressed }) => [styles.ctaWrapper, { opacity: pressed ? 0.85 : 1 }]}
          >
            <LinearGradient
              colors={['#FFE08A', '#E8C870', '#C8983C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>START MY FREE TRIAL</Text>
            </LinearGradient>
          </Pressable>

          <Pressable onPress={() => router.replace('/home')} style={styles.skipBtn}>
            <Text style={styles.skipText}>No thanks, continue without trial</Text>
          </Pressable>

          <Text style={styles.legalText}>
            By continuing, you agree to our Terms of Service.{'\n'}
            Subscription renews automatically. Cancel anytime.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 40,
  },
  trialBadge: {
    width: 130,
    height: 130,
    borderRadius: 65,
    overflow: 'hidden',
    marginBottom: 28,
    shadowColor: Colors.championGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 20,
    elevation: 15,
  },
  badgeGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDays: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 52,
    color: Colors.arenaBlack,
    lineHeight: 54,
  },
  badgeLabel: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 11,
    letterSpacing: 3,
    color: Colors.arenaBlack,
  },
  glowRing: {
    position: 'absolute',
    top: 12,
    width: 154,
    height: 154,
    borderRadius: 77,
    borderWidth: 1.5,
    borderColor: Colors.championGold,
  },
  headline: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 28,
    letterSpacing: 4,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  headlineGold: {
    fontFamily: 'Oswald_700Bold',
    color: Colors.championGold,
  },
  subHeadline: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 14,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    textTransform: 'uppercase',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: 24,
  },
  perksList: {
    width: '100%',
    gap: 16,
    marginBottom: 28,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.iron,
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  perkIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  perkEmoji: {
    fontSize: 20,
  },
  perkText: {
    flex: 1,
  },
  perkTitle: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 14,
    letterSpacing: 1.5,
    color: Colors.white,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  perkDesc: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 12,
    letterSpacing: 0.5,
    color: Colors.stoneGrey,
  },
  perkCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.arenaGold,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  checkTick: {
    color: Colors.arenaBlack,
    fontSize: 12,
    fontWeight: '900',
  },
  pricingCard: {
    width: '100%',
    backgroundColor: Colors.iron,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.arenaGold,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  pricingFree: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 20,
    letterSpacing: 3,
    color: Colors.championGold,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  pricingThen: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 14,
    letterSpacing: 1,
    color: Colors.white,
    marginBottom: 8,
  },
  pricingNote: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 12,
    letterSpacing: 0.5,
    color: Colors.stoneGrey,
  },
  ctaWrapper: {
    width: '100%',
    borderRadius: 6,
    overflow: 'hidden',
    shadowColor: Colors.championGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
    marginBottom: 14,
  },
  ctaGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: 'Oswald_700Bold',
    fontSize: 16,
    letterSpacing: 3,
    color: Colors.arenaBlack,
  },
  skipBtn: {
    paddingVertical: 8,
    marginBottom: 20,
  },
  skipText: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 13,
    letterSpacing: 1,
    color: Colors.stoneGrey,
    textDecorationLine: 'underline',
  },
  legalText: {
    fontFamily: 'Oswald_400Regular',
    fontSize: 11,
    letterSpacing: 0.5,
    color: Colors.stoneGrey,
    textAlign: 'center',
    lineHeight: 18,
    opacity: 0.6,
  },
  cornerAccentTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 50,
    height: 50,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: Colors.arenaGold,
    opacity: 0.25,
    zIndex: 1,
  },
  cornerAccentBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 50,
    height: 50,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: Colors.arenaGold,
    opacity: 0.25,
    zIndex: 1,
  },
});
