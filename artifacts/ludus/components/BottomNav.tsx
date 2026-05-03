import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import GlassPanel from './GlassPanel';

type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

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

  if (!activeRouteName || !TAB_NAME_SET.has(activeRouteName)) return null;

  const botPad = Platform.OS === 'web' ? 8 : Math.max(insets.bottom, 8);

  return (
    <View style={[styles.container, { paddingBottom: botPad }]}>
      <GlassPanel
        style={StyleSheet.absoluteFillObject}
        intensity={45}
        fill="rgba(11,14,18,0.82)"
        showTopHighlight={false}
      />
      <View style={styles.topBorder} />
      <View style={styles.inner}>
        {TABS.map((tab) => {
          const active = tab.routeName === activeRouteName;
          const tint = active ? Colors.accent : Colors.inkDim;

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
              <Feather name={tab.icon} size={20} color={tint} />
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
    overflow: 'hidden',
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.glass.whiteBorder,
  },
  inner: {
    flexDirection: 'row',
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingBottom: 6,
    paddingTop: 4,
    position: 'relative',
  },
  tabLabel: {
    ...Typography.label,
    color: Colors.inkDim,
  },
  tabLabelActive: {
    color: Colors.accent,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.accent,
    marginTop: 2,
  },
});
