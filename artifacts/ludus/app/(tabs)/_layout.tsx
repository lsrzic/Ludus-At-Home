import { Stack } from 'expo-router';
import React from 'react';
import { Colors } from '@/constants/colors';

export default function TabsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.arenaBlack },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
      <Stack.Screen name="home" options={{ animation: 'fade' }} />
      <Stack.Screen name="generate" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="workout" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="victory" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="progress" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="plan-ready" options={{ animation: 'fade' }} />
      <Stack.Screen name="trial" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
