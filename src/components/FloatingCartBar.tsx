import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PopIn from '@/components/cute/PopIn';
import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow } from '@/constants/bowtiful';
import { useCart } from '@/context/CartContext';
import { formatAmount } from '@/utils/formatPrice';

// Space the bar takes up, so lists can pad their bottom and the last row isn't hidden.
export const CART_BAR_SPACE = 96;

type FloatingCartBarProps = {
  // extra lift, e.g. to sit above a bottom tab bar
  bottomOffset?: number;
};

export default function FloatingCartBar({ bottomOffset = 0 }: FloatingCartBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems, totalAmount } = useCart();

  // Nothing in the bag → no bar at all.
  if (totalItems === 0) return null;

  const itemsLabel = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  return (
    <View style={[styles.wrapper, { bottom: insets.bottom + 12 + bottomOffset }]} pointerEvents="box-none">
      <PopIn>
        <SquishyPressable
          style={styles.bar}
          squish={0.96}
          onPress={() => router.push('/cart')}
          accessibilityRole="button"
          accessibilityLabel={`${itemsLabel} in bag, total ${formatAmount(totalAmount)}. View cart`}
        >
          <View style={styles.bagIcon}>
            <Text style={styles.bagEmoji}>🛍️</Text>
          </View>
          <View style={styles.summary}>
            <Text style={styles.items}>{itemsLabel}</Text>
            <Text style={styles.amount}>{formatAmount(totalAmount)}</Text>
          </View>
          <Text style={styles.viewCart}>View Cart ›</Text>
        </SquishyPressable>
      </PopIn>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Bow.red,
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: Bow.red,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  bagIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bagEmoji: {
    fontSize: 20,
  },
  summary: {
    flex: 1,
    marginLeft: 12,
  },
  items: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFE3EC',
  },
  amount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  viewCart: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
