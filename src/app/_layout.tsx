import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Bow } from '@/constants/bowtiful';

export default function RootLayout() {
  return (
    <>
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
      </Stack>
    </>
  );
}
