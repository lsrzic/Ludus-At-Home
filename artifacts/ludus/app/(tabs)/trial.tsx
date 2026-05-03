import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { PurchasesPackage } from 'react-native-purchases';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { H_PAD, BTN_H, CARD_RADIUS, BTN_RADIUS_PILL, Radius } from '@/constants/spacing';
import { useUser } from '@/context/UserContext';
import { useRevenueCat, REVENUECAT_ENTITLEMENT_IDENTIFIER } from '@/lib/revenuecat';
import { useSubscription } from '@/hooks/useSubscription';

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
  const rc = useRevenueCat();
  const subscription = useSubscription();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // If the user is already paid (existing entitlement, restored on launch),
  // bounce them straight to home.
  useEffect(() => {
    if (rc.isSubscribed || subscription.isPaid) {
      router.replace('/home');
    }
  }, [rc.isSubscribed, subscription.isPaid]);

  const offering = rc.offerings;
  const monthlyPackage: PurchasesPackage | undefined =
    offering?.monthly ?? offering?.availablePackages?.[0];

  const handlePurchase = async () => {
    setErrorMsg(null);
    if (!rc.isAvailable) {
      setErrorMsg('Subscriptions are not available in this build.');
      return;
    }
    if (!monthlyPackage) {
      setErrorMsg('No subscription products available right now.');
      return;
    }
    try {
      const info = await rc.purchase(monthlyPackage);
      if (info.entitlements.active?.[REVENUECAT_ENTITLEMENT_IDENTIFIER]) {
        await subscription.refetch();
        router.replace('/home');
      }
    } catch (e: unknown) {
      const err = e as { userCancelled?: boolean; message?: string };
      if (err?.userCancelled) return;
      setErrorMsg(err?.message ?? 'Purchase failed. Please try again.');
    }
  };

  const handleRestore = async () => {
    setErrorMsg(null);
    if (!rc.isAvailable) {
      setErrorMsg('Subscriptions are not available in this build.');
      return;
    }
    try {
      const info = await rc.restore();
      if (info.entitlements.active?.[REVENUECAT_ENTITLEMENT_IDENTIFIER]) {
        await subscription.refetch();
        router.replace('/home');
      } else {
        Alert.alert('No purchases found', 'We couldn\u2019t find an active subscription on this account.');
      }
    } catch (e: unknown) {
      const err = e as { message?: string };
      setErrorMsg(err?.message ?? 'Restore failed. Please try again.');
    }
  };

  const priceLabel = monthlyPackage?.product.priceString ?? '$9.99';

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const topPad = IS_WEB ? 60 : insets.top;
  const botPad = IS_WEB ? 34 : insets.bottom;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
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
            <View style={styles.badgeOuter}>
              <View style={styles.badgeInner}>
                <Text style={styles.badgeNumber}>7</Text>
                <Text style={styles.badgeLabel}>DAYS FREE</Text>
              </View>
            </View>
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
          <PricingBlock
            onPress={handlePurchase}
            isBusy={rc.isPurchasing}
            priceLabel={priceLabel}
          />

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <Pressable onPress={handleRestore} disabled={rc.isRestoring} style={styles.restoreBtn}>
            {rc.isRestoring ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.restoreText}>Restore Purchases</Text>
            )}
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
      <Feather name="check" size={16} color={Colors.crimson} style={{ marginLeft: 10 }} />
    </>
  );
}

function PricingBlock({
  onPress,
  isBusy,
  priceLabel,
}: {
  onPress: () => void;
  isBusy: boolean;
  priceLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={isBusy}
      style={({ pressed }) => [styles.pricingCta, { opacity: pressed || isBusy ? 0.85 : 1 }]}
    >
      <View style={styles.pricingBorderWrapper}>
        <View style={styles.pricingInner}>
          <View style={styles.pricingContent}>
            <Text style={styles.pricingFree}>FREE FOR 7 DAYS</Text>
            <Text style={styles.pricingAmount}>then {priceLabel} / month</Text>
            <Text style={styles.pricingNote}>No charge until your trial ends</Text>

            {/* Solid crimson CTA inside pricing block */}
            <View style={styles.ctaBtnWrap}>
              <View style={styles.ctaButton}>
                {isBusy ? (
                  <ActivityIndicator color={Colors.arenaBlack} />
                ) : (
                  <Text style={styles.ctaButtonText}>START FREE TRIAL</Text>
                )}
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
    paddingHorizontal: H_PAD,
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
    ...Typography.badgeNumber,
    color: Colors.white,
    lineHeight: 58,
  },
  badgeLabel: {
    ...Typography.tag,
    color: Colors.white,
    marginTop: -4,
  },

  /* Headline */
  headlineBlock: {
    alignItems: 'center',
    marginBottom: 14,
  },
  headlineName: {
    ...Typography.headlineName,
    color: Colors.white,
    textAlign: 'center',
    lineHeight: 34,
  },
  headlineArena: {
    ...Typography.headlineArena,
    color: Colors.crimson,
    textAlign: 'center',
    lineHeight: 56,
  },
  subHeadline: {
    ...Typography.subHeadline,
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
    borderRadius: CARD_RADIUS,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  perkIconWrap: {
    width: 44,
    height: 44,
    borderRadius: CARD_RADIUS,
    backgroundColor: Colors.glass.tintCrimson,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: Colors.glass.crimsonBorder,
  },
  perkText: {
    flex: 1,
  },
  perkTitle: {
    ...Typography.perkTitle,
    color: Colors.white,
    marginBottom: 3,
  },
  perkDesc: {
    ...Typography.bodySmall,
    color: Colors.stoneGrey,
    lineHeight: 17,
  },
  /* Pricing CTA */
  pricingCta: {
    width: '100%',
    marginBottom: 16,
  },
  pricingBorderWrapper: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.crimson,
    overflow: 'hidden',
  },
  pricingInner: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  pricingContent: {
    paddingVertical: 22,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  pricingFree: {
    ...Typography.pricingFree,
    color: Colors.crimson,
    marginBottom: 6,
  },
  pricingAmount: {
    ...Typography.pricingAmount,
    color: Colors.white,
    marginBottom: 6,
  },
  pricingNote: {
    ...Typography.bodySmall,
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
    height: BTN_H,
    borderRadius: BTN_RADIUS_PILL,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  ctaButtonText: {
    ...Typography.buttonLabel,
    color: Colors.arenaBlack,
    textTransform: 'uppercase',
  },

  /* Restore */
  restoreBtn: {
    paddingVertical: 10,
    marginTop: 4,
    marginBottom: 4,
  },
  restoreText: {
    ...Typography.skipTextSm,
    color: Colors.white,
    textDecorationLine: 'underline',
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.crimson,
    textAlign: 'center',
    marginBottom: 8,
  },

  /* Skip */
  skipBtn: {
    paddingVertical: 10,
    marginBottom: 20,
  },
  skipText: {
    ...Typography.skipTextSm,
    color: Colors.stoneGrey,
    textDecorationLine: 'underline',
  },

  /* Legal */
  legalText: {
    ...Typography.legalCaption,
    color: Colors.glass.whiteFill,
    textAlign: 'center',
  },
});
