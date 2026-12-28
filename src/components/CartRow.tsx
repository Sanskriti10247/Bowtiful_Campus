import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantityStepper from '@/components/QuantityStepper';
import { Bow } from '@/constants/bowtiful';
import type { CartItem } from '@/types/cart';
import { formatAmount } from '@/utils/formatPrice';

type CartRowProps = {
  item: CartItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
};

// One bag row. It shows data and reports taps; all cart logic stays in the provider.
export default function CartRow({ item, onIncrement, onDecrement, onRemove }: CartRowProps) {
  const { product, count } = item;
  const [imageFailed, setImageFailed] = useState(false);
  const lineTotal = product.price * count;

  return (
    <View style={styles.row}>
      <View style={styles.imageBox}>
        {imageFailed ? (
          <Text style={styles.fallback}>🎀</Text>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setImageFailed(true)}
            accessibilityLabel={product.name}
          />
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.topLine}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Pressable
            onPress={onRemove}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from bag`}
            style={({ pressed }) => [styles.remove, pressed && styles.removePressed]}
          >
            <Text style={styles.removeText}>✕</Text>
          </Pressable>
        </View>

        {/* pack size (from the catalogue) vs. how many were picked (the count) */}
        <Text style={styles.meta}>
          {product.quantity} · {formatAmount(product.price)} each
        </Text>

        <View style={styles.bottomLine}>
          <QuantityStepper
            count={count}
            productName={product.name}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
          />
          <Text
            style={styles.lineTotal}
            accessibilityLabel={`Line total for ${product.name}: ${formatAmount(lineTotal)}`}
          >
            {formatAmount(lineTotal)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: Bow.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Bow.border,
    padding: 12,
    gap: 12,
  },
  imageBox: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: Bow.blush,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 54,
    height: 54,
  },
  fallback: {
    fontSize: 32,
  },
  info: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: Bow.ink,
  },
  remove: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Bow.blush,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePressed: {
    opacity: 0.6,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '900',
    color: Bow.red,
  },
  meta: {
    fontSize: 12,
    color: Bow.inkSoft,
    marginTop: 2,
  },
  bottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '900',
    color: Bow.red,
  },
});
