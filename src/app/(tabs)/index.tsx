import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bow } from '@/constants/bowtiful';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Text style={styles.logo}>🎀</Text>

          <View style={styles.brandContainer}>
            <Text style={styles.brand}>Bowtiful Campus</Text>
            <Text style={styles.tagline}>Cute essentials for your next class</Text>
          </View>

          <View style={styles.profileIcon}>
            <Text style={styles.profileEmoji}>🌸</Text>
          </View>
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
            accessibilityLabel="Search campus essentials"
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* PROMO BANNER */}
        <View style={styles.banner}>
          <View style={styles.bannerTextBox}>
            <Text style={styles.bannerKicker}>NEW SEMESTER DROP</Text>
            <Text style={styles.bannerTitle}>Bow-nanza Week</Text>
            <Text style={styles.bannerText}>Pastel picks to make every lecture a little sweeter.</Text>
          </View>
          <Text style={styles.bannerEmoji}>🎀</Text>
        </View>

        {/* CATEGORIES */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            From pretty pens to cozy room bits, everything you need for campus life in one cute
            little store ♡
          </Text>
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

  // HEADER
  header: {
    backgroundColor: Bow.pink,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 38,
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

  // SCROLL CONTENT
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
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
    lineHeight: 20,
  },
});
