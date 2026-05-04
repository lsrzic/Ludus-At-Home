import { Redirect, Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { useAuth } from '@clerk/expo';
import { Colors } from '@/constants/colors';
import { registerAuthTokenGetter } from '@/services/api';
import { UserProvider } from '@/context/UserContext';
import { WorkoutProvider } from '@/context/WorkoutContext';

// Parent Stack for the authenticated app. Hosts the Tabs navigator and the
// deep/shared screens (which push onto this Stack so they keep their
// animations and a normal back stack while tab state stays untouched).
export default function AppLayout() {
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
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="workout" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="victory" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="plan-ready" options={{ animation: 'fade' }} />
          <Stack.Screen name="trial" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="this-week" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="edit-profile" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="edit-injuries" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="exercise-manager" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="my-workouts" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="coach-workouts" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="browse-coach-sets" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="workout-creator" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="history" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </WorkoutProvider>
    </UserProvider>
  );
}
