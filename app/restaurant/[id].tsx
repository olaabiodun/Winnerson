import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInRight,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');

import { COLORS, FONT } from '../../constants/theme';

import { useApp } from '../../contexts/AppContext';
import * as Haptics from 'expo-haptics';

export default function RestaurantDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const { menuItems: localMenu, cart, cartTotal, addToCart } = useApp();

  const [restaurant, setRestaurant] = useState<any>(null);
  const [menu, setMenu] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState('All');

  const fetchData = async () => {
    try {
      // Mock restaurant data if API fails or for prototype consistency
      let resData: any = null;
      const data = await api.get(`/restaurants/${id}`);
      setRestaurant(data.restaurant);
      setMenu((data.menu || []).map((m: any) => ({
        ...m,
        id: m._id,
        image: typeof m.image === 'string' ? { uri: m.image } : m.image || require('../../assets/images/food.png')
      })));
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, localMenu]); // Re-run if local menu changes

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const headerStyle = useAnimatedStyle(() => {
    return {
      opacity: scrollY.value > 140 ? 1 : 0,
      transform: [{ translateY: scrollY.value > 140 ? 0 : -20 }],
    };
  });

  if (loading) {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
    );
  }

  if (!restaurant) {
      return (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
              <MaterialCommunityIcons name="store-off-outline" size={48} color={COLORS.textMuted} />
              <Text style={{ fontSize: 16, color: COLORS.text }}>Restaurant not found</Text>
              <Pressable 
                onPress={() => {
                    setLoading(true);
                    fetchData();
                }}
                style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: COLORS.primary, borderRadius: 12 }}
              >
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>Try Again</Text>
              </Pressable>
          </View>
      );
  }

  return (
    <View style={s.root}>
      <StatusBar style="light" />

      {/* ── Sticky Header ── */}
      <Animated.View style={[s.stickyHeader, headerStyle, { paddingTop: insets.top }]}>
        <View style={s.stickyHeaderRow}>
          <Pressable onPress={() => router.back()} style={s.backBtnSmall}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
          </Pressable>
          <Text style={s.stickyTitle}>{restaurant.name}</Text>
          <Pressable style={s.backBtnSmall}>
            <MaterialCommunityIcons name="heart-outline" size={20} color={COLORS.text} />
          </Pressable>
        </View>
      </Animated.View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero Image ── */}
        <View style={s.heroWrapper}>
          <Image 
            source={restaurant.image ? { uri: restaurant.image } : require('../../assets/images/food.png')} 
            style={s.heroImage} 
          />
          <View style={s.heroOverlay} />
          <Pressable 
            onPress={() => router.back()} 
            style={[s.backBtn, { top: insets.top + 10 }]}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </Pressable>
        </View>

        {/* ── Restaurant Info ── */}
        <View style={s.infoCard}>
          <View style={s.infoTop}>
            <View>
              <Text style={s.resName}>{restaurant.name}</Text>
              <Text style={s.resCuisine}>{restaurant.cuisine}</Text>
            </View>
            <View style={s.ratingBox}>
              <MaterialCommunityIcons name="star" size={16} color={COLORS.accent} />
              <Text style={s.ratingVal}>4.8</Text>
            </View>
          </View>

          <View style={s.divider} />

          <View style={s.metaRow}>
            <View style={s.metaItem}>
              <MaterialCommunityIcons name="clock-outline" size={16} color={COLORS.textMuted} />
              <Text style={s.metaText}>20-30 min</Text>
            </View>
            <View style={s.metaItem}>
              <MaterialCommunityIcons name="moped" size={16} color={COLORS.textMuted} />
              <Text style={s.metaText}>Free Delivery</Text>
            </View>
            <View style={s.metaItem}>
              <MaterialCommunityIcons name="map-marker-outline" size={16} color={COLORS.textMuted} />
              <Text style={s.metaText}>1.2 km</Text>
            </View>
          </View>
        </View>

        {/* ── Categories ── */}
        <View style={s.menuSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catScroll}>
            {['All', 'Burgers', 'Sides', 'Drinks', 'Steaks'].map((cat, i) => (
              <Pressable 
                key={cat} 
                onPress={() => setSelectedCat(cat)}
                style={[s.catChip, selectedCat === cat && s.catChipActive]}
              >
                <Text style={[s.catChipText, selectedCat === cat && s.catChipTextActive]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* ── Dish List ── */}
          <View style={s.dishList}>
            <Text style={s.menuTitle}>Popular Dishes</Text>
            {menu.map((dish, i) => (
              <Animated.View key={dish.id} entering={FadeInDown.delay(100 + i * 80)}>
                <Pressable 
                  style={s.dishCard}
                  onPress={() => router.push({
                    pathname: '/product/[id]',
                    params: { 
                      id: dish.id, 
                      name: dish.name, 
                      price: dish.price, 
                      image: dish.image,
                      restaurantId: restaurant._id || restaurant.id 
                    }
                  })}
                >
                  <View style={s.dishInfo}>
                    <Text style={s.dishName}>{dish.name}</Text>
                    <Text style={s.dishDesc} numberOfLines={2}>{dish.description}</Text>
                    <View style={s.dishMeta}>
                      <Text style={s.dishPrice}>₦{dish.price.toLocaleString()}</Text>
                      <View style={s.dishDot} />
                      <Text style={s.dishCal}>{dish.calories} kcal</Text>
                    </View>
                  </View>
                  <View style={s.dishImageWrapper}>
                    <Image source={dish.image} style={s.dishThumb} />
                    <Pressable 
                      style={s.addBtn}
                      onPress={() => {
                        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        addToCart({
                          id: dish.id,
                          name: dish.name,
                          price: dish.price,
                          restaurant: restaurant.name,
                          restaurantId: restaurant._id || restaurant.id,
                          image: dish.image
                        });
                      }}
                    >
                      <MaterialCommunityIcons name="plus" size={18} color="#fff" />
                    </Pressable>
                  </View>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </View>
      </Animated.ScrollView>

      {/* ── Bottom Cart Bar ── */}
      {cart.length > 0 && (
        <View style={[s.bottomBar, { paddingBottom: insets.bottom + 10 }]}>
          <Pressable 
            style={s.cartBtn}
            onPress={() => router.push('/(tabs)/cart')}
          >
            <View style={s.cartInfo}>
              <View style={s.cartCount}>
                <Text style={s.cartCountText}>{cart.reduce((acc, item) => acc + item.qty, 0)}</Text>
              </View>
              <Text style={s.viewCartText}>View Cart</Text>
            </View>
            <Text style={s.cartTotal}>₦{cartTotal.toLocaleString()}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  
  heroWrapper: {
    height: 240,
    width: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  backBtn: {
    position: 'absolute',
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  stickyHeaderRow: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  stickyTitle: {
    fontSize: 16,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  backBtnSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  infoCard: {
    backgroundColor: COLORS.surface,
    marginTop: -30,
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
      android: { elevation: 10 },
    }),
  },
  infoTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  resName: {
    fontSize: 22,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  resCuisine: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brown50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  ratingVal: {
    fontSize: 14,
    fontWeight: FONT.bold,
    color: COLORS.primary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 15,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecond,
    fontWeight: FONT.medium,
  },

  menuSection: {
    marginTop: 20,
    paddingBottom: 100,
  },
  catScroll: {
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  catChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catChipText: {
    fontSize: 14,
    fontWeight: FONT.semi,
    color: COLORS.textSecond,
  },
  catChipTextActive: {
    color: '#fff',
  },

  dishList: {
    paddingHorizontal: 20,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginBottom: 15,
  },
  dishCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dishInfo: {
    flex: 1,
    paddingRight: 10,
  },
  dishName: {
    fontSize: 16,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  dishDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  dishMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },
  dishPrice: {
    fontSize: 15,
    fontWeight: FONT.bold,
    color: COLORS.primary,
  },
  dishDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.border,
  },
  dishCal: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  dishImageWrapper: {
    width: 90,
    height: 90,
  },
  dishThumb: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
  addBtn: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.surface,
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 15,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cartBtn: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  cartInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cartCount: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartCountText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: FONT.bold,
  },
  viewCartText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: FONT.bold,
  },
  cartTotal: {
    color: '#fff',
    fontSize: 16,
    fontWeight: FONT.black,
  },
});
