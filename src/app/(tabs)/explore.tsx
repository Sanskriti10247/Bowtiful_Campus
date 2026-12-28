import { useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PopIn from '@/components/cute/PopIn';
import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow } from '@/constants/bowtiful';
import { categories } from '@/data/categories';
import type { Category } from '@/types/category';
import { products } from '@/data/products';

const CAMPUS_TIPS = [
  { emoji: '📚', text: 'Colour-code your notes: one pretty pen per subject.' },
  { emoji: '🧋', text: 'Carry a bottle to class and sip between lectures.' },
  { emoji: '🕯️', text: 'A cozy corner makes late-night study feel softer.' },
];

export default function ExploreScreen() {
  const router = useRouter();

  const openCategory = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Explore ♡</Text>
        <Text style={styles.subtitle}>
          {categories.length} shelves · {products.length} cute campus essentials
        </Text>

        {categories.map((category, index) => {
          const count = products.filter((product) => product.categoryId === category.id).length;
          return (
            <PopIn key={category.id} delay={index * 70}>
              <SquishyPressable
                style={styles.row}
                squish={0.96}
                onPress={() => openCategory(category)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${category.name}, ${count} products`}
              >
                <View style={[styles.rowImageBox, { backgroundColor: category.color }]}>
                  <Image source={{ uri: category.image }} style={styles.rowImage} />
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{category.name}</Text>
                  <Text style={styles.rowCount}>
                    {count > 0 ? `${count} items` : 'Coming soon'}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </SquishyPressable>
            </PopIn>
          );
        })}

        <Text style={styles.tipsTitle}>Bow-tiful study tips</Text>
        {CAMPUS_TIPS.map((tip) => (
          <View key={tip.text} style={styles.tip}>
            <Text style={styles.tipEmoji}>{tip.emoji}</Text>
            <Text style={styles.tipText}>{tip.text}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Bow.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 110,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: Bow.red,
  },
  subtitle: {
    fontSize: 14,
    color: Bow.inkSoft,
    marginTop: 4,
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Bow.card,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: Bow.border,
    padding: 10,
    marginBottom: 12,
  },
  rowImageBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowImage: {
    width: 38,
    height: 38,
  },
  rowText: {
    flex: 1,
    marginLeft: 14,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Bow.ink,
  },
  rowCount: {
    fontSize: 13,
    color: Bow.inkSoft,
    marginTop: 2,
  },
  chevron: {
    fontSize: 28,
    color: Bow.pinkDeep,
    paddingHorizontal: 8,
  },
  tipsTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: Bow.ink,
    marginTop: 18,
    marginBottom: 10,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Bow.blush,
    borderRadius: 18,
    padding: 12,
    marginBottom: 10,
  },
  tipEmoji: {
    fontSize: 22,
    marginRight: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: Bow.ink,
    lineHeight: 20,
  },
});
