import { router, usePathname } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';

const TABS = [
  { label: 'Home',     route: '/home',     icon: HomeIcon },
  { label: 'Train',    route: '/generate', icon: TrainIcon },
  { label: 'Progress', route: '/progress', icon: ProgressIcon },
];

function HomeIcon({ active }: { active: boolean }) {
  const c = active ? Colors.arenaGold : Colors.stoneGrey;
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: 24, height: 24 }}>
      <View style={[navIcon.roof, { borderBottomColor: c }]} />
      <View style={[navIcon.walls, { borderColor: c }]} />
    </View>
  );
}

function TrainIcon({ active }: { active: boolean }) {
  const c = active ? Colors.arenaGold : Colors.stoneGrey;
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: 24, height: 24 }}>
      <View style={[navIcon.bolt, { borderLeftColor: c }]} />
      <View style={[navIcon.boltLower, { borderLeftColor: c }]} />
    </View>
  );
}

function ProgressIcon({ active }: { active: boolean }) {
  const c = active ? Colors.arenaGold : Colors.stoneGrey;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, width: 24, height: 24, justifyContent: 'center' }}>
      <View style={[navIcon.bar, { height: 10, backgroundColor: c, opacity: active ? 1 : 0.5 }]} />
      <View style={[navIcon.bar, { height: 16, backgroundColor: c, opacity: active ? 1 : 0.7 }]} />
      <View style={[navIcon.bar, { height: 7, backgroundColor: c, opacity: active ? 1 : 0.4 }]} />
    </View>
  );
}

const navIcon = StyleSheet.create({
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  walls: {
    width: 14,
    height: 8,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderTopWidth: 0,
  },
  bolt: {
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 0,
    borderLeftWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    marginBottom: -2,
    alignSelf: 'flex-end',
    marginRight: 2,
  },
  boltLower: {
    width: 0,
    height: 0,
    borderTopWidth: 0,
    borderBottomWidth: 7,
    borderLeftWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    alignSelf: 'flex-start',
    marginLeft: 4,
  },
  bar: {
    width: 5,
    borderRadius: 2,
  },
});

export default function BottomNav() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const botPad = Platform.OS === 'web' ? 8 : Math.max(insets.bottom, 8);

  return (
    <View style={[styles.container, { paddingBottom: botPad }]}>
      <View style={styles.inner}>
        {TABS.map((tab) => {
          const active = pathname === tab.route || (tab.route === '/home' && pathname === '/');
          const Icon = tab.icon;
          return (
            <Pressable
              key={tab.route}
              onPress={() => router.push(tab.route as any)}
              style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.7 : 1 }]}
            >
              {active && (
                <View style={styles.activeGlassWrap}>
                  {Platform.OS !== 'web' ? (
                    <BlurView intensity={16} tint="dark" style={StyleSheet.absoluteFillObject} />
                  ) : (
                    <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(20,16,0,0.72)' }]} />
                  )}
                  <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(255,192,3,0.10)', borderRadius: 12 }]} />
                  <View style={styles.activeGlassHighlight} pointerEvents="none">
                    <LinearGradient
                      colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.0)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                  </View>
                </View>
              )}
              <Icon active={active} />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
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
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
  },
  inner: {
    flexDirection: 'row',
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingBottom: 4,
    paddingTop: 2,
    position: 'relative',
  },
  activeGlassWrap: {
    position: 'absolute',
    top: -2,
    left: 6,
    right: 6,
    bottom: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,192,3,0.22)',
    overflow: 'hidden',
  },
  activeGlassHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 10,
  },
  tabLabel: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 10,
    color: Colors.stoneGrey,
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    color: Colors.arenaGold,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.arenaGold,
    marginTop: -2,
  },
});
