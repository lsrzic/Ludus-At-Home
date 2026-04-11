import { Feather } from '@expo/vector-icons';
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
import { FontFamily, Typography } from '@/constants/typography';
import { useUser } from '@/context/UserContext';

type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

const PERKS: { icon: FeatherIconName; title: string; desc: string }[] = [
  { icon: 'zap',          title: 'UNLIMITED WORKOUTS',    desc: 'Access every session, every day' },
  { icon: 'target',       title: 'AI-PERSONALIZED PLANS', desc: 'Adapts to your goals and progress' },
  { icon: 'bar-chart-2',  title: 'PERFORMANCE TRACKING',  desc: 'Watch your stats climb week over week' },
  { icon: 'award',        title: 'CHAMPION PROGRAMS',     desc: 'Elite training methods, zero fluff' },
];

const IS_WEB = Platform.OS === 'web';

export default function TrialScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useUser();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const badgePulse = useRef(new Animated.Value(1)).current;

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
  }, []);

  const name = profile?.name;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

          {/* Badge — solid crimson circle */}
          <View style={styles.badgeContainer}>
            <Animated.View style={[styles.badgeOuter, { transform: [{ scale: badgePulse }] }]}>
              <View style={styles.badgeInner}>
                <Text style={styles.badgeNumber}>7</Text>
                <Text style={styles.badgeLabel}>DAYS FREE</Text>
              </View>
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

          {/* Crimson rule */}
          <View style={styles.rule} />

          {/* Perks — flat cards with Feather icons */}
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
          <PricingBlock onPress={() => router.replace('/home')} />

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
  return (
    <View style={styles.perkRow}>
      <PerkRowContent perk={perk} />
    </View>
  );
}

function PerkRowContent({ perk }: { perk: (typeof PERKS)[0] }) {
  return (
    <>
      <View style={styles.perkIconWrap}>
        <Feather name={perk.icon} size={20} color={Colors.crimson} />
      </View>
      <View style={styles.perkText}>
        <Text style={styles.perkTitle}>{perk.title}</Text>
        <Text style={styles.perkDesc}>{perk.desc}</Text>
      </View>
      <View style={styles.checkCircle}>
        <View style={styles.checkCircleFill}>
          <Feather name="check" size={13} color={Colors.white} />
        </View>
      </View>
    </>
  );
}

function PricingBlock({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pricingCta, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={styles.pricingBorderWrapper}>
        <View style={styles.pricingInner}>
          <View style={styles.pricingContent}>
            <Text style={styles.pricingFree}>FREE FOR 7 DAYS</Text>
            <Text style={styles.pricingAmount}>then $9.99 / month</Text>
            <Text style={styles.pricingNote}>No charge until your trial ends</Text>

            {/* Solid crimson CTA inside pricing block */}
            <View style={styles.ctaBtnWrap}>
              <View style={styles.ctaButton}>
                <Text style={styles.ctaButtonText}>START FREE TRIAL</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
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
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 36,
  },

  /* Badge — solid crimson */
  badgeContainer: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  badgeOuter: {
    width: 138,
    height: 138,
    borderRadius: 69,
    overflow: 'hidden',
  },
  badgeInner: {
    flex: 1,
    backgroundColor: Colors.crimson,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeNumber: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 56,
    color: Colors.white,
    lineHeight: 58,
  },
  badgeLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 11,
    letterSpacing: 3,
    color: Colors.white,
    marginTop: -4,
  },

  /* Headline */
  headlineBlock: {
    alignItems: 'center',
    marginBottom: 14,
  },
  headlineName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 30,
    letterSpacing: 4,
    color: Colors.white,
    textAlign: 'center',
    lineHeight: 34,
  },
  headlineArena: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 46,
    letterSpacing: 5,
    color: Colors.crimson,
    textAlign: 'center',
    lineHeight: 56,
  },
  subHeadline: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    letterSpacing: 1.5,
    color: Colors.stoneGrey,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 26,
    textTransform: 'uppercase',
  },
  rule: {
    width: '90%',
    height: 1,
    marginBottom: 26,
    backgroundColor: Colors.border,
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
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  perkIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: 'rgba(155,29,32,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(155,29,32,0.25)',
  },
  perkText: {
    flex: 1,
  },
  perkTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    letterSpacing: 2,
    color: Colors.white,
    marginBottom: 3,
  },
  perkDesc: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    color: Colors.stoneGrey,
    lineHeight: 17,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
    marginLeft: 10,
  },
  checkCircleFill: {
    flex: 1,
    backgroundColor: Colors.crimson,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Pricing CTA */
  pricingCta: {
    width: '100%',
    marginBottom: 16,
  },
  pricingBorderWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.crimson,
    overflow: 'hidden',
  },
  pricingInner: {
    borderRadius: 11,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  pricingContent: {
    paddingVertical: 22,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  pricingFree: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 3.5,
    color: Colors.crimson,
    marginBottom: 6,
  },
  pricingAmount: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 14,
    color: Colors.white,
    marginBottom: 6,
  },
  pricingNote: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    color: Colors.stoneGrey,
    marginBottom: 4,
  },

  /* White pill CTA button */
  ctaBtnWrap: {
    width: '100%',
    marginTop: 14,
  },
  ctaButton: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  ctaButtonText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },

  /* Skip */
  skipBtn: {
    paddingVertical: 10,
    marginBottom: 20,
  },
  skipText: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 13,
    color: Colors.stoneGrey,
    textDecorationLine: 'underline',
    letterSpacing: 0.3,
  },

  /* Legal */
  legalText: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 10,
    color: 'rgba(255,255,255,0.18)',
    textAlign: 'center',
    lineHeight: 16,
    letterSpacing: 0.2,
  },
});
