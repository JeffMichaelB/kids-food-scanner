import React, { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ThemedView, ThemedText } from '../components/Themed';
import { supabase } from '../utils/api/supabaseClient';
import { useChildProfileStore } from '../store/childProfileStore';
import { theme } from '../theme';

export default function IndexScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const { profile, loadProfile } = useChildProfileStore();

  useEffect(() => {
    checkAuthAndProfile();
  }, []);

  const checkAuthAndProfile = async () => {
    try {
      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // No session, go to onboarding
        router.replace('/(kids)/onboarding/name');
        return;
      }

      // User is authenticated, check if profile exists
      await loadProfile();
      
      // Profile loading is handled by the store, check after a brief delay
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
      
    } catch (error) {
      console.error('Error checking auth:', error);
      router.replace('/(kids)/onboarding/name');
    }
  };

  useEffect(() => {
    if (!isLoading) {
      if (profile) {
        // Profile exists, go to main app
        router.replace('/(kids)/home');
      } else {
        // No profile, go to onboarding
        router.replace('/(kids)/onboarding/name');
      }
    }
  }, [isLoading, profile]);

  // Show loading screen while checking auth
  return (
    <ThemedView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ThemedText fontSize={theme.fontSize18}>Loading Kids Food Scanner...</ThemedText>
    </ThemedView>
  );
}
