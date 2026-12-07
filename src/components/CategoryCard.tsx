import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow } from '@/constants/bowtiful';
import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  // If the picture can't load (e.g. no internet), show a bow instead.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <SquishyPressable
      style={styles.card}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.name}`}
    >
      <View style={[styles.imageContainer, { backgroundColor: category.color }]}>
        {imageFailed ? (
          <Text style={styles.fallback}>🎀</Text>
        ) : (
          <Image
            source={{ uri: category.image }}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel={category.name}
            onError={() => setImageFailed(true)}
          />
        )}
        <Text style={styles.cornerBow}>🎀</Text>
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {category.name}
      </Text>
    </SquishyPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Bow.pinkDeep,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  image: {
    width: '68%',
    height: '68%',
  },
  fallback: {
    fontSize: 36,
  },
  cornerBow: {
    position: 'absolute',
    top: -8,
    right: -4,
    fontSize: 18,
    transform: [{ rotate: '18deg' }],
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: Bow.ink,
    textAlign: 'center',
    marginTop: 8,
  },
});
