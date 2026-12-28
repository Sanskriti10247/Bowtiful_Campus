import { Stack, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow } from '@/constants/bowtiful';

// TEMPORARY (A17): only reached after Supabase returned a real session.
// A18 replaces this with a guarded screen that loads the signed-in user.
export default function ProfileScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'Profile' }} />
      <View style={styles.center}>
        <Text style={styles.emoji}>🎀</Text>
        <Text style={styles.title}>You’re signed in!</Text>
        <Text style={styles.text}>Your profile page is coming in the next update.</Text>
        <SquishyPressable
          style={styles.button}
          onPress={() => router.dismissTo('/')}
          accessibilityRole="button"
          accessibilityLabel="Go to Home"
        >
          <Text style={styles.buttonText}>Back to the shop</Text>
        </SquishyPressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Bow.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 6,
  },
  emoji: {
    fontSize: 64,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: Bow.ink,
  },
  text: {
    fontSize: 15,
    color: Bow.inkSoft,
    textAlign: 'center',
  },
  button: {
    backgroundColor: Bow.red,
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 16,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
