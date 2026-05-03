import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { usePathname } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { navigateToTabRoot, type TabRoute } from '@/lib/navigation';

type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

const TABS: { label: string; route: TabRoute; icon: FeatherIconName }[] = [
  { label: 'Home',     route: '/home',     icon: 'home' },
  { label: 'Train',    route: '/generate', icon: 'zap' },
  { label: 'Progress', route: '/progress', icon: 'bar-chart-2' },
];

export default function BottomNav() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const navigation = useNavigation();

  const botPad = Platform.OS === 'web' ? 8 : Math.max(insets.bottom, 8);

  const handleTabPress = (tab: typeof TABS[number], isActive: boolean) => {
    // Tapping the active tab is a no-op so we don't push duplicate entries
    // or interrupt scroll position on the current screen.
    if (isActive) return;
    // Reset the (tabs) stack so the chosen tab becomes the new root. This
    // clears any deep screens (Edit Profile, etc.) and prevents tab routes
    // from accumulating in history when users hop between tabs.
    navigateToTabRoot(navigation, tab.route);
  };

  return (
    <View style={[styles.container, { paddingBottom: botPad }]}>
      <View style={styles.inner}>
        {TABS.map((tab) => {
          const active = pathname === tab.route || (tab.route === '/home' && pathname === '/');
          const tint = active ? Colors.crimson : Colors.stoneGrey;
          return (
            <Pressable
              key={tab.route}
              onPress={() => handleTabPress(tab, active)}
              style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.7 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: active }}
            >
              {active && <View style={styles.activeHighlight} />}
              <Feather name={tab.icon} size={22} color={tint} />
              <Text
                style={[styles.tabLabel, active && styles.tabLabelActive]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
              {active && <View style={styles.activeDot} />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  inner: {
    flexDirection: 'row',
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingBottom: 4,
    paddingTop: 2,
    position: 'relative',
  },
  activeHighlight: {
    position: 'absolute',
    top: -2,
    left: 6,
    right: 6,
    bottom: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.glass.activeCrimsonBorder,
    backgroundColor: Colors.glass.activeCrimsonBg,
  },
  tabLabel: {
    ...Typography.navLabel,
    color: Colors.stoneGrey,
  },
  tabLabelActive: {
    color: Colors.crimson,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.crimson,
    marginTop: -2,
  },
});
