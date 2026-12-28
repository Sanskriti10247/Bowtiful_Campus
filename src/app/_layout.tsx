import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Bow } from '@/constants/bowtiful';
import { CartProvider } from '@/context/CartContext';

export default function RootLayout() {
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
