import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar, { CART_BAR_SPACE } from '@/components/FloatingCartBar';
import FloatingHearts from '@/components/cute/FloatingHearts';
import PopIn from '@/components/cute/PopIn';
import WiggleBow from '@/components/cute/WiggleBow';
import { Bow, WEB_TAB_BAR_SPACE } from '@/constants/bowtiful';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';

import { supabase } from '../../../utils/supabase';

const CONFIG_ERROR = 'Supabase is not configured. Add your project URL and publishable key to .env.';

export default function HomeScreen() {
  const router = useRouter();

  // Controlled search input
  const [searchQuery, setSearchQuery] = useState('');

  // Categories loaded from Supabase
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  // A missing .env is known straight away, so it starts as the error.
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(supabase ? '' : CONFIG_ERROR);

  useEffect(() => {
    if (!supabase) return;

    // Ignore the response if the screen unmounted before it arrived.
    let active = true;

    supabase
      .from('category')
      .select('id,name,image,color')
      .order('id')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setError(error.message);
        } else {
          // Database IDs are numbers; routes use strings.
          setCategoryList((data ?? []).map((item) => ({ ...item, id: String(item.id) })));
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const { totalItems } = useCart();
  const tabBarSpace = Platform.OS === 'web' ? WEB_TAB_BAR_SPACE : 0;

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* HEADER */}
      <View style={styles.header}>
        <FloatingHearts />

        <View style={styles.topRow}>
          <WiggleBow size={46} />

          <View style={styles.brandContainer}>
            <Text style={styles.brand}>Bowtiful Campus</Text>
            <Text style={styles.tagline}>Cute essentials for your next class</Text>
          </View>

          <Pressable
            // Profile checks the session itself and sends guests on to /signup.
            onPress={() => router.push('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Account"
            hitSlop={6}
            style={({ pressed }) => [styles.profileIcon, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.profileEmoji}>🌸</Text>
          </Pressable>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <View style={styles.locationDetails}>
            <Text style={styles.locationTitle}>Girls Hostel, Block B ▾</Text>
            <Text style={styles.address}>Ribbon Lane, North Campus</Text>
          </View>
        </View>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search pens, snacks, bottles..."
            placeholderTextColor={Bow.inkSoft}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Search campus essentials"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          // when the cart bar shows, add its height so the last tiles stay reachable
          totalItems > 0 && { paddingBottom: styles.scrollContent.paddingBottom + CART_BAR_SPACE },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {searchQuery.trim().length > 0 && (
          <View style={styles.searchPreview}>
            <Text style={styles.searchPreviewText}>
              Searching for: <Text style={styles.searchPreviewQuery}>{searchQuery.trim()}</Text> ✨
            </Text>
          </View>
        )}

        {/* PROMO BANNER */}
        <PopIn style={styles.banner}>
          <View style={styles.bannerTextBox}>
            <Text style={styles.bannerKicker}>NEW SEMESTER DROP</Text>
            <Text style={styles.bannerTitle}>Bow-nanza Week</Text>
            <Text style={styles.bannerText}>Pastel picks to make every lecture a little sweeter.</Text>
          </View>
          <Text style={styles.bannerEmoji}>🎀</Text>
        </PopIn>

        {/* CATEGORIES */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            From pretty pens to cozy room bits, tap a shelf to peek inside ♡
          </Text>

          {loading && (
            <View style={styles.stateBox}>
              <ActivityIndicator color={Bow.red} />
              <Text style={styles.stateText}>Tying bows on the shelves…</Text>
            </View>
          )}

          {!loading && !!error && (
            <View style={styles.stateBox}>
              <Text style={styles.stateTitle}>Couldn’t load categories</Text>
              <Text style={styles.stateText}>{error}</Text>
            </View>
          )}

          {!loading && !error && categoryList.length === 0 && (
            <View style={styles.stateBox}>
              <Text style={styles.stateTitle}>No shelves yet</Text>
              <Text style={styles.stateText}>The store hasn’t added any categories. Check back soon ♡</Text>
            </View>
          )}

          <View style={styles.categoryGrid}>
            {categoryList.map((category, index) => (
              <PopIn key={category.id} delay={index * 90} style={styles.categoryWrapper}>
                <CategoryCard category={category} onPress={handleCategoryPress} />
              </PopIn>
            ))}
          </View>
        </View>
      </ScrollView>

      <FloatingCartBar bottomOffset={tabBarSpace} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Bow.background,
  },

  // HEADER
  header: {
    backgroundColor: Bow.pink,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandContainer: {
    flex: 1,
    marginLeft: 10,
  },
  brand: {
    fontSize: 24,
    fontWeight: '900',
    color: Bow.red,
    letterSpacing: 0.3,
  },
  tagline: {
    fontSize: 13,
    color: Bow.ink,
    marginTop: 2,
  },
  profileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Bow.pinkDeep,
  },
  profileEmoji: {
    fontSize: 22,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  locationDetails: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Bow.ink,
  },
  address: {
    fontSize: 12,
    color: Bow.inkSoft,
    marginTop: 2,
  },

  // SEARCH
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: Bow.pinkDeep,
    paddingHorizontal: 16,
    height: 50,
    marginTop: 16,
  },
  searchIcon: {
    fontSize: 17,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Bow.ink,
    paddingVertical: 0,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Bow.blush,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '800',
    color: Bow.red,
  },

  // SCROLL CONTENT
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  searchPreview: {
    backgroundColor: Bow.blush,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  searchPreviewText: {
    fontSize: 14,
    color: Bow.ink,
  },
  searchPreviewQuery: {
    fontWeight: '800',
    color: Bow.red,
  },

  // BANNER
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Bow.red,
    borderRadius: 24,
    padding: 18,
  },
  bannerTextBox: {
    flex: 1,
  },
  bannerKicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: Bow.pink,
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 4,
  },
  bannerText: {
    fontSize: 13,
    color: '#FFFFFF',
    marginTop: 4,
    opacity: 0.9,
  },
  bannerEmoji: {
    fontSize: 48,
    marginLeft: 8,
  },

  // CATEGORIES
  categorySection: {
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: Bow.ink,
  },
  sectionIntro: {
    fontSize: 14,
    color: Bow.inkSoft,
    marginTop: 4,
    marginBottom: 18,
    lineHeight: 20,
  },
  stateBox: {
    alignItems: 'center',
    backgroundColor: Bow.blush,
    borderRadius: 20,
    padding: 18,
    gap: 6,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Bow.red,
  },
  stateText: {
    fontSize: 14,
    color: Bow.inkSoft,
    textAlign: 'center',
    lineHeight: 20,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -7,
    rowGap: 18,
  },
  categoryWrapper: {
    width: '33.3333%',
    paddingHorizontal: 7,
  },
});
