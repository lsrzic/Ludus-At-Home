import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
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

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

          {/* Badge — premium multi-stop gradient */}
          <View style={styles.badgeContainer}>
            <Animated.View style={[styles.badgeOuter, { transform: [{ scale: badgePulse }] }]}>
              <LinearGradient
                colors={[Colors.highlightGold, Colors.arenaGold, Colors.deepAmber, Colors.shadowBronze]}
                locations={[0, 0.35, 0.7, 1]}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.badgeGradient}
              >
                {/* Specular shimmer sweep */}
                <Animated.View
                  style={[
                    styles.badgeShimmer,
                    { transform: [{ translateX: shimmerTranslate }, { rotate: '35deg' }] },
                  ]}
                />
                {/* Specular top highlight */}
                <View style={styles.badgeSpecular} pointerEvents="none">
                  <LinearGradient
                    colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.0)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                </View>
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

          {/* Gold rule */}
          <LinearGradient
            colors={['transparent', 'rgba(255,192,3,0.45)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.rule}
          />

          {/* Perks — glass cards with Feather icons */}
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
          colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.01)']}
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
        <Feather name={perk.icon} size={20} color={Colors.arenaGold} />
      </View>
      <View style={styles.perkText}>
        <Text style={styles.perkTitle}>{perk.title}</Text>
        <Text style={styles.perkDesc}>{perk.desc}</Text>
      </View>
      <View style={styles.checkCircle}>
        <LinearGradient
          colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.checkGradient}
        >
          <Feather name="check" size={13} color={Colors.arenaBlack} />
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
      {/* Gold gradient border wrapper */}
      <LinearGradient
        colors={[Colors.shadowBronze, Colors.arenaGold, Colors.deepAmber, Colors.shadowBronze, Colors.championGold]}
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

      {/* 3D gold CTA inside pricing block */}
      <View style={styles.ctaBtnWrap}>
        <View style={styles.ctaBtnBottomEdge} />
        <LinearGradient
          colors={[Colors.championGold, Colors.arenaGold, Colors.deepAmber, '#9A6300']}
          locations={[0, 0.35, 0.72, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.ctaButton}
        >
          <View style={styles.ctaBtnSpecular} pointerEvents="none">
            <LinearGradient
              colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.0)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
          </View>
          <Text style={styles.ctaButtonText}>START FREE TRIAL</Text>
        </LinearGradient>
      </View>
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

  /* Badge */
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
    elevation: 8,
    shadowColor: Colors.arenaGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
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
  badgeSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    borderRadius: 69,
  },
  badgeNumber: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 56,
    color: '#0A0A0A',
    lineHeight: 58,
  },
  badgeLabel: {
    fontFamily: FontFamily.barlowBold,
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
    fontFamily: FontFamily.barlowRegular,
    fontSize: 30,
    letterSpacing: 4,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 34,
  },
  headlineArena: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 46,
    letterSpacing: 5,
    color: Colors.arenaGold,
    textAlign: 'center',
    lineHeight: 56,
    textShadowColor: 'rgba(255,192,3,0.30)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  subHeadline: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    letterSpacing: 1.5,
    color: '#6B6B6B',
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
    borderRadius: 12,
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
    backgroundColor: 'rgba(255,255,255,0.14)',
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
    borderColor: 'rgba(255,192,3,0.20)',
  },
  perkText: {
    flex: 1,
  },
  perkTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    letterSpacing: 2,
    color: '#FFFFFF',
    marginBottom: 3,
  },
  perkDesc: {
    fontFamily: FontFamily.dmSansRegular,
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
  },
  checkGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Pricing CTA */
  pricingCta: {
    width: '100%',
    marginBottom: 16,
    elevation: 4,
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
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 3.5,
    color: Colors.championGold,
    marginBottom: 6,
    textShadowColor: 'rgba(255,192,3,0.30)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  pricingAmount: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 6,
  },
  pricingNote: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 4,
  },

  /* 3D CTA button */
  ctaBtnWrap: {
    width: '100%',
    marginTop: 14,
    position: 'relative',
  },
  ctaBtnBottomEdge: {
    position: 'absolute',
    bottom: -3,
    left: 2,
    right: 2,
    height: 8,
    borderRadius: 10,
    backgroundColor: Colors.shadowBronze,
    opacity: 0.7,
  },
  ctaButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    overflow: 'hidden',
  },
  ctaBtnSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 28,
  },
  ctaButtonText: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 3,
    color: Colors.arenaBlack,
  },

  /* Skip */
  skipBtn: {
    paddingVertical: 10,
    marginBottom: 20,
  },
  skipText: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 13,
    color: '#4A4A4A',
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
