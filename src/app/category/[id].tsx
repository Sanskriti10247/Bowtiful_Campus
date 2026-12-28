import { useEffect, useState } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import PopIn from '@/components/cute/PopIn';
import { Bow, EMOJI_CDN } from '@/constants/bowtiful';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase } from '../../../utils/supabase';

const CONFIG_ERROR = 'Supabase is not configured. Add your project URL and publishable key to .env.';

// One fetch result, remembered together with the route ID it belongs to.
type LoadResult = {
  id: string;
  category: Category | null;
  products: Product[];
  error: string;
};

// A grid cell is a real product, or an empty cell that only pads an odd last row.
type GridCell = { key: string; product: Product | null };

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // Database IDs are whole numbers, so anything else can't be a real category.
  const isValidId = /^\d+$/.test(id ?? '');

  const [result, setResult] = useState<LoadResult | null>(null);
  const { cartItems, addToCart } = useCart();

  // TEMPORARY (A11): visible bag count for testing until the floating cart bar exists.
  const bagUnits = cartItems.reduce((sum, item) => sum + item.count, 0);

  useEffect(() => {
    if (!supabase || !isValidId) return;

    // Ignore a response for an old ID or an unmounted screen.
    let active = true;

    async function load() {
      const [categoryResult, productResult] = await Promise.all([
        supabase!.from('category').select('id,name,image,color').eq('id', id).maybeSingle(),
        supabase!
          .from('products')
          .select('id,name,image,category_id,quantity,price')
          .eq('category_id', id)
          .order('id'),
      ]);
      if (!active) return;

      if (categoryResult.error || productResult.error) {
        const message = categoryResult.error
          ? `Category: ${categoryResult.error.message}`
          : `Products: ${productResult.error?.message}`;
        setResult({ id, category: null, products: [], error: message });
        return;
      }

      const row = categoryResult.data;
      setResult({
        id,
        category: row ? { ...row, id: String(row.id) } : null,
        products: (productResult.data ?? []).map((item) => ({
          ...item,
          id: String(item.id),
          category_id: String(item.category_id),
          price: Number(item.price),
        })),
        error: '',
      });
    }

    load().catch((err: unknown) => {
      if (active) setResult({ id, category: null, products: [], error: String(err) });
    });

    return () => {
      active = false;
    };
  }, [id, isValidId]);

  // Only use the stored result if it belongs to the ID on screen right now.
  const current = result?.id === id ? result : null;
  const error = !supabase ? CONFIG_ERROR : (current?.error ?? '');
  const loading = !!supabase && isValidId && !current;
  const category = current?.category ?? null;
  const categoryProducts = current?.products ?? [];

  const gridItems: GridCell[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-cell', product: null });
  }

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Loading…' }} />
        <View style={styles.notFound}>
          <ActivityIndicator size="large" color={Bow.red} />
          <Text style={styles.notFoundText}>Unwrapping cute finds…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <Text style={styles.stateEmoji}>☁️</Text>
          <Text style={styles.notFoundTitle}>Couldn’t load this shelf</Text>
          <Text style={styles.notFoundText}>{error}</Text>
          <Pressable
            style={styles.homeButton}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.homeButtonText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Invalid ID: a different screen from the "empty shelf" message below.
  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <PopIn>
            <Image
              source={{ uri: `${EMOJI_CDN}/Magnifying%20glass%20tilted%20left/3D/magnifying_glass_tilted_left_3d.png` }}
              style={styles.notFoundImage}
              accessibilityLabel="Magnifying glass"
            />
          </PopIn>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We looked under every bow, but there’s no shelf with ID “{id ?? 'unknown'}”.
          </Text>
          <Pressable
            style={styles.homeButton}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back to Home"
          >
            <Text style={styles.homeButtonText}>Take me back ♡</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={gridItems}
        keyExtractor={(item) => item.key}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <PopIn style={[styles.header, { backgroundColor: category.color }]}>
            <Image
              source={{ uri: category.image }}
              style={styles.headerImage}
              accessibilityLabel={category.name}
            />
            <View style={styles.headerText}>
              <Text style={styles.heading}>{category.name}</Text>
              {/* count real products only, never the padding cell */}
              <Text style={styles.count}>
                {categoryProducts.length} cute {categoryProducts.length === 1 ? 'find' : 'finds'} 🎀
              </Text>
              <Text style={styles.bagTest} accessibilityLabel={`Bag has ${bagUnits} items in ${cartItems.length} rows`}>
                🛍️ Bag: {bagUnits} {bagUnits === 1 ? 'item' : 'items'} · {cartItems.length}{' '}
                {cartItems.length === 1 ? 'row' : 'rows'}
              </Text>
            </View>
          </PopIn>
        }
        renderItem={({ item, index }) => (
          <PopIn delay={index * 80} style={styles.productWrapper}>
            {item.product && <ProductCard product={item.product} onAdd={addToCart} />}
          </PopIn>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Image
              source={{ uri: `${EMOJI_CDN}/Sleeping%20face/3D/sleeping_face_3d.png` }}
              style={styles.emptyImage}
              accessibilityLabel="Sleeping face"
            />
            <Text style={styles.emptyTitle}>This shelf is napping</Text>
            <Text style={styles.emptyText}>
              No products in {category.name} yet. We’re restocking with extra love, so check back soon!
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Bow.background,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },

  // HEADER
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    padding: 16,
    marginBottom: 18,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  headerImage: {
    width: 64,
    height: 64,
  },
  headerText: {
    flex: 1,
    marginLeft: 14,
  },
  heading: {
    fontSize: 24,
    fontWeight: '900',
    color: Bow.ink,
  },
  count: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '600',
    color: Bow.inkSoft,
  },

  bagTest: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '700',
    color: Bow.red,
  },

  // GRID
  row: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  productWrapper: {
    width: '48%',
  },

  // EMPTY CATEGORY
  empty: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  emptyImage: {
    width: 96,
    height: 96,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: Bow.ink,
    marginTop: 14,
  },
  emptyText: {
    fontSize: 14,
    color: Bow.inkSoft,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },

  // INVALID CATEGORY
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  stateEmoji: {
    fontSize: 64,
  },
  notFoundImage: {
    width: 110,
    height: 110,
  },
  notFoundTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Bow.red,
    marginTop: 16,
  },
  notFoundText: {
    fontSize: 15,
    color: Bow.inkSoft,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  homeButton: {
    backgroundColor: Bow.red,
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 22,
  },
  homeButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
