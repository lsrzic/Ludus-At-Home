import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { useUser } from '@/context/UserContext';

export default function EntryScreen() {
  const { profile, isLoading } = useUser();

  useEffect(() => {
    if (isLoading) return;
    if (profile?.onboardingComplete) {
      router.replace('/home');
    } else {
      router.replace('/onboarding');
    }
  }, [isLoading, profile]);

  return (
    <View style={styles.container}>
      <ActivityIndicator color={Colors.arenaGold} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.arenaBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
