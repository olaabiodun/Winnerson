import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../../lib/api';


const SCREEN_GUTTER = 14;

import { COLORS, FONT } from '../../constants/theme';

const CATEGORIES = [
  { id: '1', name: 'Top Rated', icon: 'star' },
  { id: '2', name: 'Fastest', icon: 'lightning-bolt' },
  { id: '3', name: 'Free Delivery', icon: 'moped' },
  { id: '4', name: 'Budget', icon: 'cash' },
];

import { useApp } from '../../contexts/AppContext';

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRestaurants = async () => {
    try {
      const data = await api.get('/restaurants');
      setRestaurants(data.map((r: any) => ({
        ...r,
        id: r._id,
        time: r.time || '20-30 min',
        fee: r.fee || 'Free',
        open: r.isOpen ?? true,
        image: r.image ? { uri: r.image } : require('../../assets/images/food.png'),
      })));
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const filteredRestaurants = restaurants.filter(
    restaurant =>
      restaurant.name.toLowerCase().includes(searchText.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <View style={[s.header, { paddingTop: insets.top + 6 }]}>
        <View style={s.headerBadge}>
          <MaterialCommunityIcons
            name="map-marker-radius-outline"
            size={14}
            color={COLORS.primary}
          />
          <Text style={s.headerBadgeText}>Curated for quick cravings</Text>
        </View>
        <Text style={s.headerTitle}>Restaurants</Text>
        <Text style={s.headerSub}>Find your favorite flavors</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchRestaurants();
            }}
          />
        }
      >
        {loading ? (
          <View style={{ height: 400, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 14, fontWeight: FONT.medium }}>Finding restaurants...</Text>
          </View>
        ) : (
          <>
            <Animated.View entering={FadeInDown.delay(100)} style={s.searchSection}>
              <View style={s.searchRow}>
                <View style={s.searchBar}>
                  <MaterialCommunityIcons
                    name="magnify"
                    size={20}
                    color={COLORS.textMuted}
                  />
                  <TextInput
                    placeholder="Search by name or cuisine..."
                    placeholderTextColor={COLORS.textMuted}
                    style={s.searchInput}
                    value={searchText}
                    onChangeText={setSearchText}
                  />
                </View>
                <Pressable style={s.filterBtn}>
                  <MaterialCommunityIcons
                    name="tune-variant"
                    size={18}
                    color={COLORS.text}
                  />
                </Pressable>
              </View>
            </Animated.View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.catScroll}
            >
              {CATEGORIES.map((category, index) => (
                <Animated.View
                  key={category.id}
                  entering={FadeInRight.delay(200 + index * 100)}
                >
                  <Pressable style={s.catBtn}>
                    <MaterialCommunityIcons
                      name={category.icon as any}
                      size={16}
                      color={COLORS.primary}
                    />
                    <Text style={s.catText}>{category.name}</Text>
                  </Pressable>
                </Animated.View>
              ))}
            </ScrollView>

            <View style={s.listContainer}>
              <View style={s.sectionHeading}>
                <View style={s.sectionTextBlock}>
                  <Text style={s.sectionTitle}>
                    {filteredRestaurants.length} Restaurants nearby
                  </Text>
                  <Text style={s.sectionSub}>
                    Fresh picks with delivery details at a glance
                  </Text>
                </View>
                <Pressable style={s.sortBtn}>
                  <Text style={s.sortText}>Top picks</Text>
                </Pressable>
              </View>

              {filteredRestaurants.map((restaurant, index) => (
                <Animated.View
                  key={restaurant.id}
                  entering={FadeInUp.delay(300 + index * 80)}
                >
                  <Pressable
                    style={s.resCard}
                    onPress={() => router.push({
                      pathname: '/restaurant/[id]',
                      params: { id: restaurant.id }
                    })}
                  >
                    <View style={s.imageWrapper}>
                      <Image source={restaurant.image} style={s.resImage} />
                      <View style={s.imageTint} />
                      <View style={s.resOverlay}>
                        <View style={s.bannerBadge}>
                          <Text style={s.bannerText}>{restaurant.banner}</Text>
                        </View>
                        {!restaurant.open && (
                          <View style={s.closedBadge}>
                            <Text style={s.closedText}>CLOSED</Text>
                          </View>
                        )}
                      </View>
                      <Pressable style={s.favBtn}>
                        <MaterialCommunityIcons
                          name="heart-outline"
                          size={20}
                          color="#fff"
                        />
                      </Pressable>
                    </View>

                    <View style={s.resContent}>
                      <View style={s.nameRow}>
                        <Text style={s.resName}>{restaurant.name}</Text>
                        <View style={s.ratingBadge}>
                          <MaterialCommunityIcons
                            name="star"
                            size={14}
                            color={COLORS.accent}
                          />
                          <Text style={s.ratingText}>{restaurant.rating}</Text>
                        </View>
                      </View>

                      <Text style={s.resCuisine}>{restaurant.cuisine}</Text>

                      <View style={s.metaRow}>
                        <View style={s.metaItem}>
                          <MaterialCommunityIcons
                            name="clock-outline"
                            size={14}
                            color={COLORS.textMuted}
                          />
                          <Text style={s.metaText}>{restaurant.time}</Text>
                        </View>
                        <View style={s.metaDot} />
                        <View style={s.metaItem}>
                          <MaterialCommunityIcons
                            name="moped"
                            size={14}
                            color={COLORS.green}
                          />
                          <Text style={[s.metaText, s.deliveryText]}>
                            {restaurant.fee === 'Free'
                              ? 'Free Delivery'
                              : restaurant.fee}
                          </Text>
                        </View>
                        <View style={s.metaDot} />
                        <Text style={s.metaText}>{restaurant.reviews} reviews</Text>
                      </View>
                    </View>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          </>)}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: SCREEN_GUTTER,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.brown100,
    marginBottom: 12,
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: FONT.semi,
    color: COLORS.primary,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: FONT.bold,
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  headerSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  searchSection: {
    paddingHorizontal: SCREEN_GUTTER,
    marginTop: 14,
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 1,
        shadowRadius: 16,
      },
      android: { elevation: 2 },
    }),
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: COLORS.text,
  },
  catScroll: {
    paddingHorizontal: SCREEN_GUTTER,
    paddingVertical: 10,
    gap: 10,
  },
  catBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  catText: {
    fontSize: 13,
    fontWeight: FONT.semi,
    color: COLORS.textSub,
  },
  listContainer: {
    paddingHorizontal: SCREEN_GUTTER,
    marginTop: 8,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  sectionTextBlock: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: FONT.bold,
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  sortBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.brown100,
  },
  sortText: {
    fontSize: 12,
    fontWeight: FONT.semi,
    color: COLORS.primary,
  },
  resCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    marginBottom: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 18,
      },
      android: { elevation: 3 },
    }),
  },
  imageWrapper: {
    height: 170,
    width: '100%',
  },
  resImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(17, 24, 39, 0.14)',
  },
  resOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 14,
    justifyContent: 'space-between',
  },
  bannerBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  bannerText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: FONT.bold,
  },
  closedBadge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'center',
  },
  closedText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: FONT.bold,
    letterSpacing: 1,
  },
  favBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(26,26,26,0.28)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resContent: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  resName: {
    flex: 1,
    fontSize: 18,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: FONT.bold,
    color: COLORS.primary,
  },
  resCuisine: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    fontWeight: FONT.medium,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
  },
  deliveryText: {
    color: COLORS.green,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.border,
  },
});
