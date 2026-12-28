import { useState } from 'react';
import { Animated, Image, Platform, StyleSheet, Text, View } from 'react-native';

import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow } from '@/constants/bowtiful';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const { getProductCount } = useCart();
  const countInBag = getProductCount(product.id);
  // Drives the little heart that floats up from the ADD button.
  const [heart] = useState(() => new Animated.Value(0));

  const handleAdd = () => {
    heart.setValue(0);
    Animated.timing(heart, {
      toValue: 1,
      duration: 700,
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => onAdd(product));
  };

  const heartRise = heart.interpolate({ inputRange: [0, 1], outputRange: [0, -46] });
  const heartScale = heart.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.3, 1] });
  const heartOpacity = heart.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] });

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        {imageFailed ? (
          <Text style={styles.fallback}>🎀</Text>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel={product.name}
            onError={() => setImageFailed(true)}
          />
        )}
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>

      <Text style={styles.quantity}>
        {product.quantity}
        {countInBag > 0 && <Text style={styles.inBag}>  ·  {countInBag} in bag</Text>}
      </Text>

      <View style={styles.bottomRow}>
        <Text style={styles.price}>₹{product.price}</Text>

        <View>
          <Animated.Text
            pointerEvents="none"
            style={[
              styles.heart,
              { opacity: heartOpacity, transform: [{ translateY: heartRise }, { scale: heartScale }] },
            ]}
          >
            💖
          </Animated.Text>

          <SquishyPressable
            style={styles.addButton}
            squish={0.85}
            onPress={handleAdd}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
          >
            <Text style={styles.addButtonText}>ADD</Text>
          </SquishyPressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 10,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: Bow.border,
    backgroundColor: Bow.card,
    shadowColor: Bow.pinkDeep,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 18,
    backgroundColor: Bow.blush,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  image: {
    width: '72%',
    height: '72%',
  },
  fallback: {
    fontSize: 44,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Bow.ink,
    minHeight: 38,
  },
  quantity: {
    fontSize: 12,
    color: Bow.inkSoft,
    marginTop: 4,
    marginBottom: 10,
  },
  inBag: {
    color: Bow.red,
    fontWeight: '700',
  },
  bottomRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: Bow.red,
  },
  addButton: {
    backgroundColor: Bow.red,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  heart: {
    position: 'absolute',
    alignSelf: 'center',
    top: 0,
    fontSize: 18,
  },
});
