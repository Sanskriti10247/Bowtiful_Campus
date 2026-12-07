import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bow } from '@/constants/bowtiful';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Explore ♡</Text>
      <Text style={styles.subtitle}>More cute shelves coming soon.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Bow.background,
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
  },
});
