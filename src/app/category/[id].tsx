import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { Bow, EMOJI_CDN } from '@/constants/bowtiful';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';
import { showAlert } from '@/utils/showAlert';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // find → one category (or undefined); filter → every product on that shelf
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const handleAdd = (product: Product) => {
    showAlert('Cart coming soon 🎀', `${product.name} will be ready to add once the cart opens!`);
  };

  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <Image
            source={{ uri: `${EMOJI_CDN}/Magnifying%20glass%20tilted%20left/3D/magnifying_glass_tilted_left_3d.png` }}
            style={styles.notFoundImage}
            accessibilityLabel="Magnifying glass"
          />
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We looked under every bow, but there’s no shelf with ID “{id ?? 'unknown'}”.
          </Text>
          <Pressable
            style={styles.homeButton}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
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

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: category.color }]}>
          <Image source={{ uri: category.image }} style={styles.headerImage} accessibilityLabel={category.name} />
          <View style={styles.headerText}>
            <Text style={styles.heading}>{category.name}</Text>
            <Text style={styles.count}>{categoryProducts.length} cute finds 🎀</Text>
          </View>
        </View>

        <View style={styles.grid}>
          {categoryProducts.map((product) => (
            <View key={product.id} style={styles.productWrapper}>
              <ProductCard product={product} onAdd={handleAdd} />
            </View>
          ))}
        </View>
      </ScrollView>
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

  // GRID
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  productWrapper: {
    width: '48%',
  },

  // INVALID CATEGORY
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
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
