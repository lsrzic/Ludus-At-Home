import { Redirect, Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { useAuth } from '@clerk/expo';
import { Colors } from '@/constants/colors';
import { registerAuthTokenGetter } from '@/services/api';
import { UserProvider } from '@/context/UserContext';
import { WorkoutProvider } from '@/context/WorkoutContext';

export default function TabsLayout() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  useEffect(() => {
    registerAuthTokenGetter(() => getToken());
  }, [getToken]);

  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href={'/sign-in' as never} />;

  return (
    <UserProvider>
      <WorkoutProvider>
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
      <Stack.Screen name="this-week" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="edit-profile" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="exercise-manager" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="my-workouts" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="coach-workouts" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="browse-coach-sets" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="workout-creator" options={{ animation: 'slide_from_right' }} />
    </Stack>
      </WorkoutProvider>
    </UserProvider>
  );
}
