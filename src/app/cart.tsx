import { Stack, useRouter } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import PopIn from '@/components/cute/PopIn';
import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow, EMOJI_CDN } from '@/constants/bowtiful';
import { useCart } from '@/context/CartContext';
import { confirmAction } from '@/utils/showAlert';
import { formatAmount } from '@/utils/formatPrice';

export default function CartScreen() {
  const router = useRouter();
  // Rows, totals and actions all come from the one cart context (single source of truth).
  const {
    cartItems,
    totalItems,
    totalAmount,
    addToCart,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const handleClear = async () => {
    const confirmed = await confirmAction(
      'Empty your bag?',
      `This removes all ${totalItems} ${totalItems === 1 ? 'item' : 'items'} from your bag.`,
      'Clear bag',
    );
    if (confirmed) clearCart();
  };

  // Back to the Home tab, closing the cart (and any category screens in between).
  const startShopping = () => router.dismissTo('/');

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Your Bag' }} />
        <PopIn style={styles.empty}>
          <Image
            source={{ uri: `${EMOJI_CDN}/Shopping%20bags/3D/shopping_bags_3d.png` }}
            style={styles.emptyImage}
            accessibilityLabel="Empty shopping bags"
          />
          <Text style={styles.emptyTitle}>Your bag is empty</Text>
          <Text style={styles.emptyText}>
            Nothing here yet! Pick some cute campus essentials and they’ll wait for you here.
          </Text>
          <SquishyPressable
            style={styles.primaryButton}
            onPress={startShopping}
            accessibilityRole="button"
            accessibilityLabel="Start shopping"
          >
            <Text style={styles.primaryButtonText}>Start Shopping 🎀</Text>
          </SquishyPressable>
        </PopIn>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'Your Bag' }} />

      <FlatList
        data={cartItems}
        // one row per product, so the product ID is a stable, unique key
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>
              {cartItems.length} {cartItems.length === 1 ? 'product' : 'products'} in your bag
            </Text>
            <Pressable
              onPress={handleClear}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear bag"
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Text style={styles.clearText}>Clear bag</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <CartRow
            item={item}
            onIncrement={() => addToCart(item.product)}
            onDecrement={() => decrementQuantity(item.product.id)}
            onRemove={() => removeFromCart(item.product.id)}
          />
        )}
      />

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
          <Text
            style={styles.footerTotal}
            accessibilityLabel={`Bag total ${formatAmount(totalAmount)} for ${totalItems} items`}
          >
            {formatAmount(totalAmount)}
          </Text>
        </View>
        <SquishyPressable
          style={styles.secondaryButton}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="Keep shopping"
        >
          <Text style={styles.secondaryButtonText}>Keep shopping</Text>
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
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Bow.ink,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '700',
    color: Bow.red,
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.6,
  },
  separator: {
    height: 12,
  },

  // FOOTER
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Bow.card,
    borderTopWidth: 2,
    borderTopColor: Bow.border,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  footerLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Bow.inkSoft,
  },
  footerTotal: {
    fontSize: 24,
    fontWeight: '900',
    color: Bow.ink,
  },
  secondaryButton: {
    backgroundColor: Bow.blush,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: Bow.pink,
  },
  secondaryButtonText: {
    color: Bow.red,
    fontWeight: '800',
    fontSize: 15,
  },

  // EMPTY
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Bow.ink,
  },
  emptyText: {
    fontSize: 15,
    color: Bow.inkSoft,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 21,
  },
  primaryButton: {
    backgroundColor: Bow.red,
    borderRadius: 999,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 20,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
});
