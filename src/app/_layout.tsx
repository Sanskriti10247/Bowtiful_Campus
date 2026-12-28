import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppState, Platform } from 'react-native';

import { Bow } from '@/constants/bowtiful';
import { CartProvider } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

export default function RootLayout() {
  // Phones: refresh the session token only while the app is on screen.
  // (Browsers handle this themselves, so web is skipped.)
  useEffect(() => {
    const client = supabase;
    if (!client || Platform.OS === 'web') return;

    const syncRefresh = (state: string | null | undefined) => {
      if (state === 'active') {
        void client.auth.startAutoRefresh();
      } else {
        void client.auth.stopAutoRefresh();
      }
    };

    syncRefresh(AppState.currentState);
    const subscription = AppState.addEventListener('change', syncRefresh);

    return () => {
      subscription.remove(); // no listener left behind
      void client.auth.stopAutoRefresh();
    };
  }, []);

  return (
    // One CartProvider above every route, so the bag survives navigation.
    <CartProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Bow.pink },
          headerTintColor: Bow.red,
          headerTitleStyle: { color: Bow.ink, fontWeight: '800' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: Bow.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="category/[id]" options={{ headerBackTitle: 'Home' }} />
        <Stack.Screen name="cart" options={{ title: 'Your Bag' }} />
        <Stack.Screen name="signup" options={{ title: 'Account' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      </Stack>
    </CartProvider>
  );
}
