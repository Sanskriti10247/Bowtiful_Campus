import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bow } from '@/constants/bowtiful';
import { useCart } from '@/context/CartContext';

// TEMPORARY (A13): placeholder so "View Cart" has somewhere to go. The full cart is A14.
export default function CartScreen() {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'Your Bag' }} />
      <View style={styles.center}>
        <Text style={styles.emoji}>🛍️</Text>
        <Text style={styles.title}>Your bag</Text>
        <Text style={styles.text}>
          {totalItems} {totalItems === 1 ? 'item' : 'items'} · ₹{totalAmount.toFixed(2)}
        </Text>
        <Text style={styles.text}>The full cart screen is coming next.</Text>
        <Pressable
          style={styles.button}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="Keep shopping"
        >
          <Text style={styles.buttonText}>Keep shopping ♡</Text>
        </Pressable>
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
