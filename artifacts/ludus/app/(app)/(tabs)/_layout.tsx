import { Tabs } from 'expo-router';
import React from 'react';
import { Colors } from '@/constants/colors';
import BottomNav from '@/components/BottomNav';

// Bottom tab navigator. Each tab is a folder with its own Stack `_layout`,
// so Home / Train / Progress own independent navigation stacks and switching
// between them preserves scroll position and in-screen state.
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.arenaBlack },
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="generate" options={{ title: 'Train' }} />
      <Tabs.Screen name="progress" />
    </Tabs>
  );
}
