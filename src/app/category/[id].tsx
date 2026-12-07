import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bow, EMOJI_CDN } from '@/constants/bowtiful';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // find → one category, or undefined if the ID is wrong
  const category = categories.find((item) => item.id === id);

  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.center}>
          <Image
            source={{ uri: `${EMOJI_CDN}/Magnifying%20glass%20tilted%20left/3D/magnifying_glass_tilted_left_3d.png` }}
            style={styles.bigImage}
            accessibilityLabel="Magnifying glass"
          />
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.text}>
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
      <View style={styles.center}>
        <View style={[styles.imageBubble, { backgroundColor: category.color }]}>
          <Image source={{ uri: category.image }} style={styles.bigImage} accessibilityLabel={category.name} />
        </View>
        <Text style={styles.heading}>{category.name}</Text>
        <Text style={styles.text}>Cute products are coming next 🎀</Text>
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
  },
  imageBubble: {
    padding: 20,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  bigImage: {
    width: 110,
    height: 110,
  },
  heading: {
    fontSize: 26,
    fontWeight: '900',
    color: Bow.ink,
    marginTop: 16,
  },
  text: {
    fontSize: 15,
    color: Bow.inkSoft,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  notFoundTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Bow.red,
    marginTop: 16,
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
