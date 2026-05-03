import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';

type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

// Loose local type for BottomTabBarProps so we don't pull in
// @react-navigation/bottom-tabs (it's only a transitive dep of expo-router).
type TabBarProps = {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  navigation: {
    navigate: (name: string) => void;
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
};

const TABS: { label: string; routeName: string; icon: FeatherIconName }[] = [
  { label: 'Home',     routeName: 'home',     icon: 'home' },
  { label: 'Train',    routeName: 'generate', icon: 'zap' },
  { label: 'Progress', routeName: 'progress', icon: 'bar-chart-2' },
];

const TAB_NAME_SET = new Set(TABS.map((t) => t.routeName));

export default function BottomNav({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const activeRouteName = state.routes[state.index]?.name;

  // Defensive guard: only render when the active route is one of the
  // three real tabs.
  if (!activeRouteName || !TAB_NAME_SET.has(activeRouteName)) return null;

  const botPad = Platform.OS === 'web' ? 8 : Math.max(insets.bottom, 8);

  return (
    <View style={[styles.container, { paddingBottom: botPad }]}>
      <View style={styles.inner}>
        {TABS.map((tab) => {
          const active = tab.routeName === activeRouteName;
          const tint = active ? Colors.crimson : Colors.stoneGrey;

          const onPress = () => {
            const target = state.routes.find((r) => r.name === tab.routeName)?.key;
            if (!target) return;
            const event = navigation.emit({
              type: 'tabPress',
              target,
              canPreventDefault: true,
            });
            if (!active && !event.defaultPrevented) {
              navigation.navigate(tab.routeName);
            }
          };

          return (
            <Pressable
              key={tab.routeName}
              onPress={onPress}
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
