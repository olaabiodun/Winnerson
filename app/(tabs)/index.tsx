import { AppSwitcherModal } from '@/components/AppSwitcherModal';
import { GlobalFilterModal } from '@/components/GlobalFilterModal';
import { useApp } from '@/contexts/AppContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { router, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, SHADOW } from '../../constants/theme';
import { api } from '../../lib/api';

const { width: W } = Dimensions.get('window');
const CARD_W = (W - 36) / 2;

const CAMPUS_LOCATIONS = [
  'Hostel A, B, C, D',
  'Admin Block',
  'Dufuhs Clinic',
  'Teaching Hospital',
  'Physiotherapy Complex',
  'Physiotherapy Complex Hostel',
  'Eye/Cancer/Renal Center'
];

const PROMOS = [
  { id: '1', title: "Today's Special", subtitle: '20% OFF gourmet burgers', code: 'BURGER20', color: COLORS.brown700 },
  { id: '2', title: 'Free Delivery', subtitle: 'On orders above ₦5,000', code: 'FREEDEL', color: COLORS.brown800 },
  { id: '3', title: 'New Arrivals', subtitle: 'Freshly added to our menu', code: null, color: COLORS.brown600 },
];

const TAG_COLORS: Record<string, { bg: string; color: string }> = {
  'Bestseller': { bg: COLORS.brown100, color: COLORS.text },
  'Popular': { bg: COLORS.brown100, color: COLORS.text },
  'New': { bg: COLORS.brown100, color: COLORS.text },
  "Chef's Pick": { bg: COLORS.brown100, color: COLORS.text },
  'Hot Deal': { bg: COLORS.brown100, color: COLORS.text },
};

function DishCard({ item, index, onAdd, liked, onToggleLike }: any) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const discount = item.oldPrice ? Math.round((1 - item.price / item.oldPrice) * 100) : null;
  const tagStyle = item.tag ? TAG_COLORS[item.tag] : null;

  return (
    <Animated.View
      entering={FadeInDown.delay(150 + index * 80).springify()}
      style={[s.dishCard, animStyle]}
    >
      <Pressable
        onPress={() => router.push({
          pathname: '/product/[id]',
          params: {
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.imageUri || item.image,
            restaurantId: item.restaurant?._id || item.restaurant
          }
        })}
      >
        <View style={s.dishImageWrap}>
          <Image source={item.image} style={s.dishImage} />
          <View style={s.dishImageTop}>
            {item.tag && tagStyle && (
              <View style={[s.tagBadge, { backgroundColor: tagStyle.bg }]}>
                <Text style={[s.tagText, { color: tagStyle.color }]}>{item.tag}</Text>
              </View>
            )}
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onToggleLike();
              }}
              style={s.likeBtn}
              hitSlop={8}
            >
              <MaterialCommunityIcons
                name={liked ? 'heart' : 'heart-outline'}
                size={15}
                color={liked ? COLORS.red : '#fff'}
              />
            </Pressable>
          </View>
          <View style={s.timeBadge}>
            <MaterialCommunityIcons name="clock-outline" size={10} color="#fff" />
            <Text style={s.timeText}>{item.time} min</Text>
          </View>
          {discount && (
            <View style={s.discountBadge}>
              <Text style={s.discountText}>-{discount}%</Text>
            </View>
          )}
        </View>
        <View style={s.dishContent}>
          <Text style={s.dishName} numberOfLines={1}>{item.name}</Text>
          <Text style={s.dishCategory}>{item.category}</Text>
          <View style={s.dishRow}>
            <View style={s.ratingRow}>
              <MaterialCommunityIcons name="star" size={11} color={COLORS.accent} />
              <Text style={s.ratingText}>{item.rating}</Text>
              <Text style={s.reviewCount}>({item.reviews})</Text>
            </View>
            <View style={s.calRow}>
              <MaterialCommunityIcons name="fire" size={11} color={COLORS.primary} />
              <Text style={s.calText}>{item.calories}</Text>
            </View>
          </View>
          <View style={s.priceRow}>
            <View>
              <Text style={s.dishPrice}>₦{item.price.toLocaleString()}</Text>
              {item.oldPrice && (
                <Text style={s.dishOldPrice}>₦{item.oldPrice.toLocaleString()}</Text>
              )}
            </View>
            <Pressable
              style={s.addBtn}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onAdd({
                  ...item,
                  restaurantId: item.restaurant?._id || item.restaurant
                });
              }}
            >
              <MaterialCommunityIcons name="plus" size={16} color="#fff" />
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function TrendingCard({ item, index, onAdd }: any) {
  const router = useRouter();
  return (
    <Animated.View entering={FadeInRight.delay(200 + index * 100)} style={s.trendCard}>
      <Pressable
        onPress={() => router.push({
          pathname: '/product/[id]',
          params: {
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.imageUri || item.image,
            restaurantId: item.restaurant?._id || item.restaurant
          }
        })}
      >
        <Image source={item.image} style={s.trendImage} />
        <View style={s.trendContent}>
          <Text style={s.trendName} numberOfLines={1}>{item.name}</Text>
          <View style={s.trendRow}>
            <Text style={s.trendPrice}>₦{item.price.toLocaleString()}</Text>
            <View style={s.trendLabelContainer}>
              <MaterialCommunityIcons name="fire" size={11} color="#FF6B35" />
              <Text style={s.trendLabelText}>Trending</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function PromoCard({ item, index }: any) {
  return (
    <Animated.View entering={FadeInRight.delay(100 + index * 100)} style={[s.promoCard, { backgroundColor: item.color }]}>
      <Text style={s.promoTitle}>{item.title}</Text>
      <Text style={s.promoSub}>{item.subtitle}</Text>
      {item.code && (
        <View style={s.promoCodeWrap}>
          <Text style={s.promoCode}>{item.code}</Text>
        </View>
      )}
      <Pressable style={s.promoBtn}>
        <Text style={s.promoBtnText}>Claim</Text>
        <MaterialCommunityIcons name="arrow-right" size={13} color={item.color} />
      </Pressable>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const {
    addToCart,
    globalSearchQuery,
    setGlobalSearchQuery,
    user,
    updateAddress,
    settings,
    favoriteDishes,
    favoriteRestaurants,
    toggleFavoriteDish,
    toggleFavoriteRestaurant,
    updateUser,
    activeGlobalFilter,
    setActiveGlobalFilter
  } = useApp();
  const insets = useSafeAreaInsets();
  const [selectedCat, setSelectedCat] = useState('all');
  const [dishes, setDishes] = useState<any[]>([]);
  const [trending, setTrending] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [newPhone, setNewPhone] = useState(user.phone || '');

  useEffect(() => {
    if (user.phone) setNewPhone(user.phone);
  }, [user.phone]);

  const [restaurants, setRestaurants] = useState<any[]>([]);

  const displayLocation = useMemo(() => {
    if (user.address) {
      return user.address;
    }
    return 'DUFUHS Campus';
  }, [user.address]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dishesData, trendingData, catsData, resData] = await Promise.all([
          api.get('/restaurants/menu/all'),
          api.get('/restaurants/trending'),
          api.get('/categories'),
          api.get('/restaurants')
        ]);

        setRestaurants(resData.map((r: any) => ({
          ...r,
          image: typeof r.image === 'string' ? { uri: r.image } : r.image || require('../../assets/images/food.png')
        })));
        setCategories([{ id: 'all', name: 'All', icon: 'apps' }, ...catsData.map((c: any) => ({ ...c, id: c.name.toLowerCase() }))]);

        setTrending(trendingData.map((d: any) => ({
          ...d,
          id: d._id,
          rating: d.rating ?? 0,
          reviews: d.reviews ?? 0,
          time: d.time || '15-25',
          calories: d.calories ?? 0,
          image: typeof d.image === 'string' ? { uri: d.image } : d.image || require('../../assets/images/food.png'),
          imageUri: typeof d.image === 'string' ? d.image : null,
        })));

        const mappedDishes = dishesData.map((d: any) => ({
          ...d,
          id: d._id,
          rating: d.rating ?? 0,
          reviews: d.reviews ?? 0,
          time: d.time || '20-30',
          calories: d.calories ?? 0,
          image: typeof d.image === 'string' ? { uri: d.image } : d.image || require('../../assets/images/food.png'),
          imageUri: typeof d.image === 'string' ? d.image : null,
          category: d.category || 'General',
        }));
        setDishes(mappedDishes);

        const userDataStr = await AsyncStorage.getItem('userData');
        let userState = '';

        if (userDataStr) {
          const userData = JSON.parse(userDataStr);
          userState = userData.user?.state || userData.state;
        }

        if (!userState) {
          try {
            const profile = await api.get('/auth/profile');
            if (profile && profile.state) {
              userState = profile.state;
              const updatedData = userDataStr ? JSON.parse(userDataStr) : {};
              await AsyncStorage.setItem('userData', JSON.stringify({ ...updatedData, state: userState }));
            }
          } catch (profileErr) {
            console.log('Could not refresh profile:', profileErr);
          }
        }

        if (userState && !user.address) {
          updateAddress(userState);
        }
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const [sortBy, setSortBy] = useState('Recommended');

  const filteredDishes = useMemo(() => {
    let base = [...dishes];
    if (selectedCat !== 'all') {
      base = base.filter(d => d.category.toLowerCase() === selectedCat.toLowerCase());
    }
    if (globalSearchQuery.trim()) {
      base = base.filter(d => d.name.toLowerCase().includes(globalSearchQuery.toLowerCase()));
    }

    // Apply activeGlobalFilter
    if (activeGlobalFilter) {
      switch (activeGlobalFilter) {
        case 'popular':
          base = base.filter(d => (d.rating || 0) >= 4.0 || d.tag === 'Bestseller');
          break;
        case 'rating':
          base = base.filter(d => (d.rating || 0) >= 4.5);
          break;
        case 'price-low':
          base = base.filter(d => d.price <= 3500);
          break;
        case 'fast':
          base = base.filter(d => parseInt(d.time || '30') <= 25);
          break;
        case 'verified':
          base = base.filter(d => (d.rating || 0) >= 4.2);
          break;
      }
    }

    // Apply Sorting
    switch (sortBy) {
      case 'Price: Low':
        base.sort((a, b) => a.price - b.price);
        break;
      case 'Rating':
        base.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'Fastest':
        base.sort((a, b) => parseInt(a.time || '60') - parseInt(b.time || '60'));
        break;
      default:
        // 'Recommended' - no specific sort or can be randomized/based on tag
        base.sort((a, b) => (a.tag === 'Bestseller' ? -1 : 1));
        break;
    }

    return base;
  }, [selectedCat, globalSearchQuery, dishes, sortBy, activeGlobalFilter]);

  const filteredRestaurants = useMemo(() => {
    let base = [...restaurants];

    if (activeGlobalFilter) {
      switch (activeGlobalFilter) {
        case 'popular':
          base = base.filter(r => (r.rating || 4.5) >= 4.5);
          break;
        case 'rating':
          base = base.filter(r => (r.rating || 4.5) >= 4.7);
          break;
        case 'price-low':
          base = base.filter(r => !r.deliveryFee || parseInt(r.deliveryFee) === 0 || r.deliveryFee.toLowerCase() === 'free');
          break;
        case 'fast':
          base = base.filter(r => parseInt(r.deliveryTime || '30') <= 25);
          break;
        case 'verified':
          base = base.filter(r => r.isOpen !== false);
          break;
      }
    }

    return base;
  }, [restaurants, activeGlobalFilter]);

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <Animated.View entering={FadeInDown.delay(50)} style={[s.header, { paddingTop: insets.top + 6 }]}>
        <Pressable style={s.locationBtn} onPress={() => setShowStatePicker(true)}>
          <MaterialCommunityIcons name="map-marker" size={14} color={COLORS.primary} />
          <View>
            <Text style={s.deliverLabel}>Deliver to</Text>
            <View style={s.locationRow}>
              <Text style={s.locationText}>{displayLocation}</Text>
              <MaterialCommunityIcons name="chevron-down" size={14} color={COLORS.textMuted} />
            </View>
          </View>
        </Pressable>
        <View style={s.headerRight}>
          <Pressable
            style={s.iconBtn}
            onPress={() => router.push('/notifications')}
          >
            <MaterialCommunityIcons name="bell-outline" size={20} color={COLORS.text} />
            <View style={s.notifDot} />
          </Pressable>
          <Pressable
            style={s.iconBtn}
            onPress={() => setShowAppSwitcher(true)}
          >
            <MaterialCommunityIcons name="apps" size={22} color={COLORS.primary} />
          </Pressable>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 90 }}>
        {loading ? (
          <View style={{ flex: 1, height: 400, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 14, fontWeight: FONT.medium }}>Loading your menu...</Text>
          </View>
        ) : (
          <>
            <Animated.View entering={FadeInDown.delay(100)} style={s.searchSection}>
              <View style={s.searchBar}>
                <MaterialCommunityIcons name="magnify" size={20} color={COLORS.textMuted} />
                <TextInput
                  placeholder="Search for dishes, restaurants..."
                  placeholderTextColor={COLORS.textMuted}
                  style={s.searchInput}
                  value={globalSearchQuery}
                  onChangeText={setGlobalSearchQuery}
                />
                {globalSearchQuery.length > 0 && (
                  <Pressable onPress={() => setGlobalSearchQuery('')}>
                    <MaterialCommunityIcons name="close-circle" size={16} color={COLORS.textMuted} />
                  </Pressable>
                )}
              </View>
              <Pressable style={s.filterBtn} onPress={() => setShowFilterModal(true)}>
                <MaterialCommunityIcons name="tune-variant" size={18} color="#fff" />
                {activeGlobalFilter && (
                  <View style={{
                    position: 'absolute',
                    top: -2,
                    right: -2,
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: COLORS.green,
                    borderWidth: 2,
                    borderColor: '#fff'
                  }} />
                )}
              </Pressable>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(150)} style={s.statsStrip}>
              {[
                { icon: 'store', label: '120+ Restaurants', color: COLORS.primary },
                { icon: 'lightning-bolt', label: '15 min avg delivery', color: '#F59E0B' },
                { icon: 'shield-check', label: 'Safe & Hygienic', color: COLORS.green },
              ].map((stat, i) => (
                <View key={i} style={s.statItem}>
                  <MaterialCommunityIcons name={stat.icon as any} size={13} color={stat.color} />
                  <Text style={s.statText}>{stat.label}</Text>
                </View>
              ))}
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(180)} style={s.advertContainer}>
              <Image
                source={
                  settings && settings.homeCategoriesBannerUrl
                    ? { uri: settings.homeCategoriesBannerUrl }
                    : require('../../assets/images/advert.png')
                }
                style={s.advertImageFull}
              />
            </Animated.View>

            <View style={s.section}>
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Categories</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catScroll}>
                {categories.map((cat, i) => (
                  <Animated.View key={cat.id} entering={FadeInRight.delay(300 + i * 60)}>
                    <Pressable
                      onPress={() => setSelectedCat(cat.id)}
                      style={[s.catBtn, selectedCat === cat.id && s.catBtnActive]}
                    >
                      <View style={[s.catIcon, selectedCat === cat.id && s.catIconActive]}>
                        <MaterialCommunityIcons
                          name={cat.icon as any}
                          size={18}
                          color={selectedCat === cat.id ? '#fff' : COLORS.primary}
                        />
                      </View>
                      <Text style={[s.catText, selectedCat === cat.id && s.catTextActive]}>{cat.name}</Text>
                    </Pressable>
                  </Animated.View>
                ))}
              </ScrollView>
            </View>

            <View style={s.section}>
              <View style={s.sectionHeader}>
                <View style={s.sectionTitleRow}>
                  <MaterialCommunityIcons name="trending-up" size={16} color={COLORS.green} />
                  <Text style={s.sectionTitle}>Trending Now</Text>
                </View>
                <Pressable onPress={() => router.push({ pathname: '/explore-list', params: { type: 'trending', title: 'Trending Now' } })}>
                  <Text style={s.viewAll}>See all</Text>
                </Pressable>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.trendScroll}>
                {trending.map((t, i) => <TrendingCard key={t.id} item={t} index={i} onAdd={addToCart} />)}
              </ScrollView>
            </View>

            <View style={s.section}>
              <View style={s.sectionHeader}>
                <View style={s.sectionTitleRow}>
                  <MaterialCommunityIcons name="silverware-fork-knife" size={15} color={COLORS.primary} />
                  <Text style={s.sectionTitle}>Featured Dishes</Text>
                </View>
                <Pressable
                  style={s.viewAllBtn}
                  onPress={() => router.push({ pathname: '/explore-list', params: { type: 'featured', title: 'Featured Dishes' } })}
                >
                  <Text style={s.viewAll}>View all</Text>
                  <MaterialCommunityIcons name="arrow-right" size={12} color={COLORS.primary} />
                </Pressable>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.sortScroll}>
                {['Recommended', 'Price: Low', 'Rating', 'Fastest'].map((s2) => (
                  <Pressable
                    key={s2}
                    onPress={() => {
                      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSortBy(s2);
                    }}
                    style={[s.sortChip, sortBy === s2 && s.sortChipActive]}
                  >
                    <Text style={[s.sortText, sortBy === s2 && s.sortTextActive]}>{s2}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={s.dishGrid}>
                {filteredDishes.map((dish, i) => (
                  <DishCard
                    key={dish.id}
                    item={dish}
                    index={i}
                    onAdd={addToCart}
                    liked={favoriteDishes.includes(dish.id)}
                    onToggleLike={() => toggleFavoriteDish(dish.id)}
                  />
                ))}
                {filteredDishes.length === 0 && (
                  <View style={s.emptyState}>
                    <MaterialCommunityIcons name="food-off" size={40} color={COLORS.textMuted} />
                    <Text style={s.emptyText}>No dishes found</Text>
                  </View>
                )}
              </View>
            </View>

            {/* ── Restaurants Near You ── */}
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <View style={s.sectionTitleRow}>
                  <MaterialCommunityIcons name="map-marker-radius" size={15} color={COLORS.primary} />
                  <Text style={s.sectionTitle}>Near You</Text>
                </View>
                <Pressable onPress={() => router.push({ pathname: '/explore-list', params: { type: 'near-you', title: 'Restaurants Near You' } })}>
                  <Text style={s.viewAll}>See all</Text>
                </Pressable>
              </View>
              {filteredRestaurants.map((r, i) => (
                <Animated.View key={r._id || i} entering={FadeInDown.delay(200 + i * 80)}>
                  <Pressable
                    style={s.restRow}
                    onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: r._id } })}
                  >
                    <View style={s.restThumb}>
                      <Image source={r.image} style={s.restImage} />
                      {!r.isOpen && r.isOpen !== undefined && <View style={s.closedOverlay}><Text style={s.closedText}>Closed</Text></View>}
                    </View>

                    <View style={s.restInfo}>
                      <View style={s.restNameRow}>
                        <Text style={s.restName}>{r.name}</Text>
                        {r.isOpen !== false && <View style={s.openDot} />}
                      </View>
                      <Text style={s.restCuisine}>{r.cuisine || 'Nigerian · Continental'}</Text>
                      <View style={s.restMeta}>
                        <MaterialCommunityIcons name="star" size={11} color={COLORS.accent} />
                        <Text style={s.restRating}>{r.rating || '4.5'}</Text>
                        <Text style={s.restDot}>·</Text>
                        <MaterialCommunityIcons name="clock-outline" size={11} color={COLORS.textMuted} />
                        <Text style={s.restTime}>{r.deliveryTime || '20-30 min'}</Text>
                        <Text style={s.restDot}>·</Text>
                        <MaterialCommunityIcons name="moped" size={11} color={COLORS.textMuted} />
                        <Text style={s.restFee}>{r.deliveryFee || 'Free'}</Text>
                      </View>
                    </View>

                    <Pressable
                      style={s.restFavBtn}
                      onPress={(e) => {
                        e.stopPropagation();
                        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        toggleFavoriteRestaurant(r._id);
                      }}
                    >
                      <MaterialCommunityIcons
                        name={favoriteRestaurants.includes(r._id) ? "heart" : "heart-outline"}
                        size={16}
                        color={favoriteRestaurants.includes(r._id) ? COLORS.red : COLORS.textMuted}
                      />
                    </Pressable>
                  </Pressable>
                </Animated.View>
              ))}
              {filteredRestaurants.length === 0 && (
                <View style={s.emptyState}>
                  <Text style={s.emptyText}>No restaurants found matching this filter</Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
      <AppSwitcherModal
        visible={showAppSwitcher}
        onClose={() => setShowAppSwitcher(false)}
        currentRole="customer"
      />

      <GlobalFilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
      />

      {/* State Picker Modal */}
      <Modal visible={showStatePicker} transparent animationType="slide">
        <View style={s.pickerOverlay}>
          <View style={s.pickerSheet}>
            <View style={s.pickerHeader}>
              <Text style={s.pickerTitle}>Set Delivery Info</Text>
              <Pressable onPress={() => setShowStatePicker(false)}>
                <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
              </Pressable>
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text style={s.inputLabel}>Phone Number</Text>
              <View style={s.inputWrapper}>
                <MaterialCommunityIcons name="phone-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={newPhone}
                  onChangeText={setNewPhone}
                  placeholder="e.g. 0801 234 5678"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                />
              </View>
              <Text style={s.inputLabel}>Select Campus Location</Text>
            </View>

            <FlatList
              data={CAMPUS_LOCATIONS}
              keyExtractor={item => item}
              renderItem={({ item }) => {
                const isActive = displayLocation.includes(item);
                return (
                  <Pressable
                    style={s.stateItem}
                    onPress={() => {
                      updateAddress(item);
                      if (newPhone.trim()) {
                        updateUser({ phone: newPhone });
                      }
                      setShowStatePicker(false);
                    }}
                  >
                    <Text style={[s.stateText, isActive && s.stateTextActive]}>{item}</Text>
                    {isActive && <MaterialCommunityIcons name="check" size={20} color={COLORS.primary} />}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },

  /* ── Header ── */
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingBottom: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  locationBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  deliverLabel: { color: COLORS.textMuted, fontSize: 10, fontWeight: FONT.medium },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  locationText: { color: COLORS.text, fontSize: 13, fontWeight: FONT.bold },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  notifDot: {
    position: 'absolute', top: 10, right: 10,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.red,
    borderWidth: 1.5, borderColor: '#fff',
  },
  cartBadge: {
    position: 'absolute', top: 5, right: 5,
    minWidth: 14, height: 14, borderRadius: 7,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2,
  },
  cartBadgeText: { color: '#fff', fontSize: 9, fontWeight: FONT.bold },

  /* ── Search ── */
  searchSection: {
    flexDirection: 'row', paddingHorizontal: 14, gap: 8,
    paddingTop: 12, paddingBottom: 8,
  },
  searchBar: {
    flex: 1, height: 42, backgroundColor: COLORS.surface,
    borderRadius: 12, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, gap: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 13, fontWeight: FONT.medium },
  filterBtn: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },

  /* ── Stats Strip ── */
  statsStrip: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginHorizontal: 14, marginBottom: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 12, paddingVertical: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statText: { color: COLORS.textSub, fontSize: 11, fontWeight: FONT.semi },

  /* ── Advert Banner ── */
  advertContainer: {
    marginHorizontal: 14,
    height: 180,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: '#000',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 10 },
      android: { elevation: 6 },
    }),
  },
  advertImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    opacity: 0.75,
  },
  advertImageFull: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  advertOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  advertBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  advertBadgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: FONT.black,
  },
  advertTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: FONT.bold,
    maxWidth: '80%',
    lineHeight: 28,
  },
  advertSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 6,
    fontWeight: FONT.medium,
  },
  advertBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  advertBtnText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: FONT.bold,
  },

  /* ── Promo ── */
  promoScroll: { paddingHorizontal: 14, gap: 10, paddingBottom: 4 },
  promoCard: {
    width: W * 0.65, borderRadius: 16, padding: 14,
    justifyContent: 'space-between',
  },
  promoTitle: { color: '#fff', fontSize: 15, fontWeight: FONT.bold },
  promoSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: FONT.medium, marginTop: 2 },
  promoCodeWrap: {
    alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginTop: 8,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', borderStyle: 'dashed',
  },
  promoCode: { color: '#fff', fontSize: 11, fontWeight: FONT.black, letterSpacing: 1.5 },
  promoBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start', marginTop: 10,
    backgroundColor: '#fff', borderRadius: 8, paddingVertical: 5, paddingHorizontal: 10,
  },
  promoBtnText: { fontSize: 12, fontWeight: FONT.bold },

  /* ── Section ── */
  section: { marginBottom: 16 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, marginBottom: 10,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: FONT.bold },
  viewAll: { color: COLORS.primary, fontSize: 12, fontWeight: FONT.semi },
  viewAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },

  /* ── Sort chips ── */
  sortScroll: { paddingHorizontal: 14, gap: 8, marginBottom: 10 },
  sortChip: {
    paddingVertical: 5, paddingHorizontal: 12, borderRadius: 20,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
  },
  sortChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  sortText: { fontSize: 11, fontWeight: FONT.medium, color: COLORS.textMuted },
  sortTextActive: { color: COLORS.primary, fontWeight: FONT.bold },

  /* ── Categories ── */
  catScroll: { paddingHorizontal: 14, gap: 8 },
  catBtn: {
    alignItems: 'center', gap: 5, paddingVertical: 8, paddingHorizontal: 12,
    backgroundColor: COLORS.surface, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  catBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  catIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center',
  },
  catIconActive: { backgroundColor: COLORS.primary },
  catText: { color: COLORS.textMuted, fontSize: 11, fontWeight: FONT.semi },
  catTextActive: { color: COLORS.primary, fontWeight: FONT.bold },

  /* ── Trending ── */
  trendScroll: { paddingHorizontal: 14, gap: 10 },
  trendCard: {
    width: 130, backgroundColor: COLORS.surface, borderRadius: 14,
    overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border,
  },
  trendImage: { width: '100%', height: 80, resizeMode: 'cover' },
  trendContent: { padding: 8 },
  trendName: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.text },
  trendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  trendLabelContainer: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  trendLabelText: { fontSize: 10, color: '#FF6B35', fontWeight: FONT.semi },
  trendPrice: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.primary },

  /* ── Dish Grid ── */
  dishGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10 },
  dishCard: {
    width: CARD_W,
    marginHorizontal: 4, marginBottom: 10,
    backgroundColor: COLORS.surface, borderRadius: 16,
    overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  dishImageWrap: { height: 110, width: '100%' },
  dishImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  dishImageTop: {
    position: 'absolute', top: 7, left: 7, right: 7,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  tagBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontSize: 9, fontWeight: FONT.bold },
  likeBtn: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center',
  },
  timeBadge: {
    position: 'absolute', bottom: 7, left: 7,
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(0,0,0,0.55)', paddingVertical: 3, paddingHorizontal: 6, borderRadius: 8,
  },
  timeText: { color: '#fff', fontSize: 9, fontWeight: FONT.bold },
  discountBadge: {
    position: 'absolute', bottom: 7, right: 7,
    backgroundColor: COLORS.primary, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 2,
  },
  discountText: { color: '#fff', fontSize: 9, fontWeight: FONT.black },
  dishContent: { padding: 10 },
  dishName: { color: COLORS.text, fontSize: 13, fontWeight: FONT.bold, marginBottom: 1 },
  dishCategory: { color: COLORS.textMuted, fontSize: 10, fontWeight: FONT.medium, marginBottom: 5 },
  dishRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingText: { color: COLORS.text, fontSize: 10, fontWeight: FONT.semi },
  reviewCount: { color: COLORS.textMuted, fontSize: 10 },
  calRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  calText: { color: COLORS.textMuted, fontSize: 10, fontWeight: FONT.medium },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  dishPrice: { color: COLORS.primary, fontSize: 14, fontWeight: FONT.bold },
  dishOldPrice: {
    color: COLORS.textMuted, fontSize: 10, fontWeight: FONT.regular,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },

  /* ── Empty ── */
  emptyState: { flex: 1, alignItems: 'center', paddingVertical: 40, width: '100%' },
  emptyText: { color: COLORS.textMuted, marginTop: 8, fontSize: 14 },

  /* ── Restaurants ── */
  restRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginHorizontal: 14, marginBottom: 10,
    backgroundColor: COLORS.surface, borderRadius: 14,
    padding: 10, borderWidth: 1, borderColor: COLORS.border,
  },
  restThumb: { width: 60, height: 60, borderRadius: 10, overflow: 'hidden' },
  restImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  closedOverlay: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  closedText: { color: '#fff', fontSize: 9, fontWeight: FONT.bold },
  restInfo: { flex: 1 },
  restNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  restName: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.text },
  openDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green },
  restCuisine: { color: COLORS.textMuted, fontSize: 11, fontWeight: FONT.medium, marginVertical: 2 },
  restMeta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  restRating: { color: COLORS.text, fontSize: 11, fontWeight: FONT.semi },
  restDot: { color: COLORS.textMuted, fontSize: 11 },
  restTime: { color: COLORS.textMuted, fontSize: 11 },
  restFee: { color: COLORS.green, fontSize: 11, fontWeight: FONT.semi },
  restFavBtn: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center',
  },

  /* ── Picker Styles ── */
  pickerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  pickerSheet: { backgroundColor: COLORS.white, borderRadius: 24, padding: 20, maxHeight: '80%', ...SHADOW.lg },
  pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  pickerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  stateItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  stateText: { fontSize: 16, color: COLORS.text },
  stateTextActive: { color: COLORS.primary, fontWeight: FONT.bold },

  inputLabel: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 8, marginLeft: 4 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brown50,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  inputIcon: { marginRight: 12 },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: FONT.medium,
  },
});
