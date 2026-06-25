import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useMemo, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  Dimensions, Image, Pressable, ScrollView, StyleSheet,
  Text, View, TextInput, Alert, Platform, ActivityIndicator
} from 'react-native';
import Animated, {
  FadeInDown, FadeInUp,
  useAnimatedStyle, useSharedValue, useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SHADOW } from '../../constants/theme';
import { useApp } from '@/contexts/AppContext';
import { api } from '@/lib/api';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

const { width: W } = Dimensions.get('window');

export default function OwnerDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { 
    userName, restaurantOrders, menuItems, 
    markOrderComplete, myRestaurant, createRestaurant,
    toggleItemAvailability 
  } = useApp();
  
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);
  const [activeTab, setActiveTab] = useState<'menu' | 'orders' | 'stats'>('menu');
  const scrollY = useSharedValue(0);
  const { loadSessionData } = useApp();

  useFocusEffect(
    useCallback(() => {
      loadSessionData();
    }, [loadSessionData])
  );

  // Setup State
  const [setupName, setSetupName] = useState('');
  const [setupAddress, setSetupAddress] = useState('');
  const [setupCuisine, setSetupCuisine] = useState('');
  const [setupImage, setSetupImage] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handlePickSetupImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need gallery access to upload your restaurant photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
    });
    if (!result.canceled) setSetupImage(result.assets[0].uri);
  };

  const handleCreateRestaurant = async () => {
    if (!setupName.trim() || !setupAddress.trim()) {
      Alert.alert('Error', 'Please enter at least a name and address');
      return;
    }
    setIsCreating(true);
    try {
      let finalImageUrl = setupImage;
      if (setupImage && !setupImage.startsWith('http')) {
        const uploadRes = await api.uploadImage(setupImage);
        finalImageUrl = uploadRes.url;
      }

      await createRestaurant({
        name: setupName,
        address: setupAddress,
        cuisine: setupCuisine,
        image: finalImageUrl,
      });
      Alert.alert('Success', 'Your restaurant is now live!');
    } catch (e) {
      Alert.alert('Error', 'Failed to create restaurant');
    } finally {
      setIsCreating(false);
    }
  };

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const headerStyle = useAnimatedStyle(() => ({
    opacity: scrollY.value > 140 ? 1 : 0,
    transform: [{ translateY: scrollY.value > 140 ? 0 : -20 }],
  }));

  const statsSummary = useMemo(() => {
    const completedOrders = restaurantOrders.filter(o => o.status === 'completed');
    const totalRev = completedOrders.reduce((sum, o) => sum + o.total, 0);
    const activeCount = restaurantOrders.filter(o => o.status !== 'completed').length;
    
    return {
      revenue: totalRev,
      activeOrders: activeCount,
      totalItems: menuItems.length,
      completedCount: completedOrders.length
    };
  }, [restaurantOrders, menuItems]);

  // UTILITY FOR INITIALS AVATAR
  const getCustomerInitials = (name: string) => {
    if (!name) return 'C';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  if (!myRestaurant) {
    return (
      <View style={s.root}>
        <StatusBar style="dark" />
        
        <View style={[s.header, { paddingTop: insets.top + 10 }]}>
          <View style={s.headerLeft}>
            <Text style={s.headerEyebrow}>Welcome, Owner</Text>
            <Text style={s.headerTitle}>Launch Store</Text>
          </View>
          <Pressable style={s.headerIconBtn} onPress={() => setShowAppSwitcher(true)}>
            <MaterialCommunityIcons name="apps" size={20} color={COLORS.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Animated.View entering={FadeInDown} style={s.setupContainer}>
            <View style={s.setupHero}>
              <Pressable style={s.setupImageCircle} onPress={handlePickSetupImage}>
                {setupImage ? (
                  <Image source={{ uri: setupImage }} style={s.setupImage} />
                ) : (
                  <View style={s.setupImagePlaceholder}>
                    <MaterialCommunityIcons name="camera-plus-outline" size={26} color={COLORS.primary} />
                  </View>
                )}
              </Pressable>
              <View style={s.setupHeroText}>
                <Text style={s.setupHeroTitle}>Business Profile</Text>
                <Text style={s.setupHeroSub}>Add your restaurant details to start selling</Text>
              </View>
            </View>

            <View style={s.setupForm}>
              <View style={s.setupInputGroup}>
                <Text style={s.setupLabel}>Restaurant Name</Text>
                <View style={s.compactInputBox}>
                  <MaterialCommunityIcons name="store-outline" size={18} color={COLORS.brown400} style={s.inputIcon} />
                  <TextInput 
                    style={s.compactInput} 
                    value={setupName} 
                    onChangeText={setSetupName} 
                    placeholder="e.g. Winner's Culinary Kitchen" 
                    placeholderTextColor={COLORS.brown300}
                  />
                </View>
              </View>

              <View style={s.setupInputGroup}>
                <Text style={s.setupLabel}>Business Address</Text>
                <View style={s.compactInputBox}>
                  <MaterialCommunityIcons name="map-marker-outline" size={18} color={COLORS.brown400} style={s.inputIcon} />
                  <TextInput 
                    style={s.compactInput} 
                    value={setupAddress} 
                    onChangeText={setSetupAddress} 
                    placeholder="e.g. David Umahi Campus Walkways" 
                    placeholderTextColor={COLORS.brown300}
                  />
                </View>
              </View>

              <View style={s.setupInputGroup}>
                <Text style={s.setupLabel}>Cuisine / Category</Text>
                <View style={s.compactInputBox}>
                  <MaterialCommunityIcons name="food-fork-drink" size={18} color={COLORS.brown400} style={s.inputIcon} />
                  <TextInput 
                    style={s.compactInput} 
                    value={setupCuisine} 
                    onChangeText={setSetupCuisine} 
                    placeholder="e.g. Fast Food, African, Pastry" 
                    placeholderTextColor={COLORS.brown300}
                  />
                </View>
              </View>

              <Pressable 
                style={[s.setupLaunchBtn, isCreating && { opacity: 0.7 }]} 
                onPress={handleCreateRestaurant}
                disabled={isCreating}
              >
                {isCreating ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={s.setupLaunchBtnText}>Create Business Profile</Text>
                    <MaterialCommunityIcons name="chevron-right" size={20} color="#fff" />
                  </>
                )}
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>

        <AppSwitcherModal 
          visible={showAppSwitcher} 
          onClose={() => setShowAppSwitcher(false)} 
          currentRole="owner" 
        />
      </View>
    );
  }

  return (
    <View style={s.root}>
      <StatusBar style="light" />

      {/* Premium Frosted Sticky Header */}
      <Animated.View style={[s.stickyHeader, headerStyle, { paddingTop: insets.top }]}>
        <View style={s.stickyHeaderRow}>
          <Text style={s.stickyTitle}>{myRestaurant.name}</Text>
          <Pressable style={s.headerIconBtn} onPress={() => setShowAppSwitcher(true)}>
            <MaterialCommunityIcons name="apps" size={20} color={COLORS.text} />
          </Pressable>
        </View>
      </Animated.View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* Beautiful Banner Hero */}
        <View style={s.heroWrapper}>
          <Image 
            source={myRestaurant.image ? { uri: myRestaurant.image } : require('../../assets/images/food.png')} 
            style={s.heroImage} 
          />
          <View style={s.heroOverlay} />
          <View style={[s.heroTopActions, { top: insets.top + 10 }]}>
            <Pressable style={s.heroIconBtn} onPress={() => setShowAppSwitcher(true)}>
              <MaterialCommunityIcons name="apps" size={20} color="#fff" />
            </Pressable>
          </View>
        </View>

        {/* Overlapping Info Card */}
        <View style={s.infoCard}>
          <View style={s.infoTop}>
            <View style={{ flex: 1 }}>
              <Text style={s.resName}>{myRestaurant.name}</Text>
              <Text style={s.resCuisine}>{myRestaurant.cuisine || 'Nigerian • Continental'}</Text>
              
              <View style={s.locationRow}>
                <MaterialCommunityIcons name="map-marker" size={14} color={COLORS.primary} />
                <Text style={s.locationText} numberOfLines={1}>{myRestaurant.address}</Text>
              </View>
            </View>
            <View style={s.statusBadge}>
              <View style={s.statusDot} />
              <Text style={s.statusText}>LIVE</Text>
            </View>
          </View>

          <View style={s.cardDivider} />

          {/* Premium stats summary grid */}
          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statVal}>₦{(statsSummary.revenue / 1000).toFixed(1)}k</Text>
              <Text style={s.statLbl}>Revenue</Text>
            </View>
            <View style={s.statDiv} />
            <View style={s.statItem}>
              <Text style={s.statVal}>{statsSummary.activeOrders}</Text>
              <Text style={s.statLbl}>Active Orders</Text>
            </View>
            <View style={s.statDiv} />
            <View style={s.statItem}>
              <Text style={s.statVal}>{statsSummary.totalItems}</Text>
              <Text style={s.statLbl}>Dishes</Text>
            </View>
          </View>
        </View>

        {/* Premium Slidable Pill Navigation */}
        <View style={s.tabRow}>
          {(['menu', 'orders', 'stats'] as const).map(tab => (
            <Pressable 
              key={tab} 
              onPress={() => setActiveTab(tab)}
              style={[s.tab, activeTab === tab && s.tabActive]}
            >
              <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
                {tab === 'menu' ? 'Menu Catalog' : tab === 'orders' ? 'Incoming Orders' : 'Store Metrics'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Tab View Contents */}
        <View style={s.content}>
          
          {/* MENU CATALOG TAB */}
          {activeTab === 'menu' && (
            <Animated.View entering={FadeInUp.duration(500)}>
              <View style={s.sectionHeader}>
                <View>
                  <Text style={s.sectionTitle}>Menu Catalog</Text>
                  <Text style={s.sectionSubtitle}>Manage dishes & toggle online availability</Text>
                </View>
                <Pressable style={s.addBtn} onPress={() => router.push('/(owner)/menu')}>
                  <MaterialCommunityIcons name="plus" size={18} color="#fff" />
                  <Text style={s.addBtnText}>Add Dish</Text>
                </Pressable>
              </View>

              {menuItems.map((item) => (
                <View key={item.id} style={s.dishCard}>
                  <View style={s.dishInfo}>
                    <Text style={s.dishName}>{item.name}</Text>
                    <Text style={s.dishPrice}>₦{item.price.toLocaleString()}</Text>
                    
                    <Pressable 
                      onPress={() => toggleItemAvailability(item.id)}
                      style={[s.availBtn, { backgroundColor: item.available ? 'rgba(46, 204, 113, 0.08)' : '#FDEDEC' }]}
                    >
                      <View style={[s.availDot, { backgroundColor: item.available ? '#2ECC71' : '#E74C3C' }]} />
                      <Text style={[s.availText, { color: item.available ? '#27AE60' : '#C0392B' }]}>
                        {item.available ? 'Available' : 'Sold Out'}
                      </Text>
                    </Pressable>
                  </View>
                  
                  {item.image && (
                    <Image 
                      source={typeof item.image === 'string' ? { uri: item.image } : item.image} 
                      style={s.dishImg} 
                    />
                  )}
                </View>
              ))}
            </Animated.View>
          )}

          {/* ACTIVE INCOMING ORDERS TAB */}
          {activeTab === 'orders' && (
            <Animated.View entering={FadeInUp.duration(500)}>
              <Text style={s.sectionTitle}>Active Orders</Text>
              <Text style={[s.sectionSubtitle, { marginBottom: 16 }]}>Tap Complete when the meal is ready for delivery</Text>
              
              {restaurantOrders.length > 0 ? (
                restaurantOrders.map(order => (
                  <View key={order.id} style={s.orderCard}>
                    <View style={s.orderTopRow}>
                      <View style={s.orderAvatarBox}>
                        <Text style={s.orderAvatarText}>{getCustomerInitials(order.customerName)}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.orderCustName}>{order.customerName}</Text>
                        <Text style={s.orderTimeText}>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                      </View>
                      <Text style={s.orderAmtText}>₦{order.total.toLocaleString()}</Text>
                    </View>

                    <View style={s.orderItemsBox}>
                      {order.items.map((i, idx) => (
                        <View key={idx} style={s.orderItemRow}>
                          <Text style={s.orderItemQty}>{i.qty}x</Text>
                          <Text style={s.orderItemName}>{i.name}</Text>
                        </View>
                      ))}
                    </View>

                    {order.status !== 'completed' && (
                      <Pressable style={s.completeBtn} onPress={() => markOrderComplete(order.id || order._id)}>
                        <MaterialCommunityIcons name="check-circle-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
                        <Text style={s.completeBtnText}>Mark as Completed</Text>
                      </Pressable>
                    )}
                  </View>
                ))
              ) : (
                <View style={s.emptyStateBox}>
                  <MaterialCommunityIcons name="receipt-text-outline" size={48} color={COLORS.border} />
                  <Text style={s.emptyStateText}>No pending active orders</Text>
                  <Text style={s.emptyStateSub}>Incoming orders will appear here automatically</Text>
                </View>
              )}
            </Animated.View>
          )}

          {/* REVENUE STATS TAB */}
          {activeTab === 'stats' && (
            <Animated.View entering={FadeInUp.duration(500)} style={s.statsView}>
              <View style={s.revCard}>
                <Text style={s.revLabel}>Total Revenue Generated</Text>
                <Text style={s.revVal}>₦{statsSummary.revenue.toLocaleString()}</Text>
                
                <View style={s.revGrid}>
                  <View style={s.revGridItem}>
                    <Text style={s.revGridLabel}>Completed Orders</Text>
                    <Text style={s.revGridVal}>{statsSummary.completedCount}</Text>
                  </View>
                  <View style={s.revGridItem}>
                    <Text style={s.revGridLabel}>Items Prepared</Text>
                    <Text style={s.revGridVal}>{statsSummary.totalItems}</Text>
                  </View>
                </View>

                <View style={s.chartContainer}>
                  <Text style={s.chartTitle}>Weekly Revenue Distribution</Text>
                  <View style={s.chartPlaceholder}>
                    {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
                      <View key={i} style={s.chartBarCol}>
                        <View style={[s.bar, { height: h, backgroundColor: i === 6 ? COLORS.primary : 'rgba(242, 115, 22, 0.2)' }]} />
                        <Text style={s.chartDayText}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'][i]}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </Animated.View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      <AppSwitcherModal visible={showAppSwitcher} onClose={() => setShowAppSwitcher(false)} currentRole="owner" />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    backgroundColor: COLORS.white, 
    paddingHorizontal: 16, 
    paddingBottom: 14, 
    borderBottomWidth: 1, 
    borderBottomColor: COLORS.border, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  headerLeft: {},
  headerEyebrow: { fontSize: 11, color: COLORS.textMuted, fontWeight: FONT.medium },
  headerTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text, marginTop: 2 },
  headerIconBtn: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    backgroundColor: COLORS.brown50, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: COLORS.border 
  },
  
  stickyHeader: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  stickyHeaderRow: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  stickyTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },

  heroWrapper: { height: 260, width: '100%' },
  heroImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
  heroTopActions: { position: 'absolute', right: 20, flexDirection: 'row', gap: 10 },
  heroIconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },

  // Breathtaking overlapping card
  infoCard: { 
    backgroundColor: COLORS.white, 
    marginTop: -40, 
    marginHorizontal: 20, 
    borderRadius: 24, 
    padding: 22, 
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.md 
  },
  infoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  resName: { fontSize: 22, fontWeight: FONT.black, color: COLORS.text },
  resCuisine: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, fontWeight: FONT.medium },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  locationText: { fontSize: 12, color: COLORS.textSub, fontWeight: FONT.medium },
  statusBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    backgroundColor: 'rgba(46, 204, 113, 0.08)', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: RADIUS.full 
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2ECC71' },
  statusText: { fontSize: 10, fontWeight: '900', color: '#27AE60', letterSpacing: 0.5 },
  cardDivider: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: 18 },
  
  // Stats Row
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: FONT.black, color: COLORS.text },
  statLbl: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, fontWeight: FONT.semi },
  statDiv: { width: 1, height: 28, backgroundColor: COLORS.borderLight },

  // Premium Pill Navigation Tab Row
  tabRow: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 22, gap: 10 },
  tab: { 
    paddingHorizontal: 14, 
    paddingVertical: 9, 
    borderRadius: RADIUS.full, 
    backgroundColor: COLORS.white, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    ...SHADOW.sm 
  },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.textSub },
  tabTextActive: { color: '#fff' },

  // Sections
  content: { paddingHorizontal: 20, paddingTop: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  sectionTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  sectionSubtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  addBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    backgroundColor: COLORS.primary, 
    paddingHorizontal: 14, 
    paddingVertical: 8, 
    borderRadius: RADIUS.lg,
    ...SHADOW.sm 
  },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: FONT.bold },

  // Menu item cards
  dishCard: { 
    flexDirection: 'row', 
    backgroundColor: COLORS.white, 
    borderRadius: 20, 
    padding: 16, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOW.sm 
  },
  dishInfo: { flex: 1, justifyContent: 'space-between', gap: 6 },
  dishName: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  dishPrice: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.primary },
  availBtn: { 
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start', 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    borderRadius: 8,
    gap: 6
  },
  availDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  availText: { fontSize: 10, fontWeight: '800' },
  dishImg: { width: 76, height: 76, borderRadius: 14, marginLeft: 12, borderWidth: 1, borderColor: COLORS.borderLight },

  // Active Orders Cards
  orderCard: { 
    backgroundColor: COLORS.white, 
    borderRadius: 20, 
    padding: 18, 
    marginBottom: 14, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    ...SHADOW.sm 
  },
  orderTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  orderAvatarBox: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    backgroundColor: COLORS.brown50, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border 
  },
  orderAvatarText: { fontSize: 13, fontWeight: '900', color: COLORS.primary },
  orderCustName: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  orderTimeText: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  orderAmtText: { fontSize: 15, fontWeight: FONT.black, color: COLORS.primary },
  
  orderItemsBox: { 
    backgroundColor: COLORS.background, 
    padding: 14, 
    borderRadius: 14, 
    marginVertical: 14, 
    borderWidth: 0.5, 
    borderColor: COLORS.borderLight 
  },
  orderItemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  orderItemQty: { fontSize: 12, fontWeight: '900', color: COLORS.primary, width: 24 },
  orderItemName: { fontSize: 13, color: COLORS.text, fontWeight: FONT.medium },

  completeBtn: { 
    backgroundColor: COLORS.primary, 
    height: 44, 
    borderRadius: 14, 
    flexDirection: 'row',
    justifyContent: 'center', 
    alignItems: 'center',
    ...SHADOW.sm 
  },
  completeBtnText: { color: '#fff', fontSize: 13, fontWeight: FONT.bold },
  
  // Empty states
  emptyStateBox: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyStateText: { color: COLORS.text, fontSize: 15, fontWeight: FONT.bold, marginTop: 12 },
  emptyStateSub: { color: COLORS.textMuted, fontSize: 12, marginTop: 4, textAlign: 'center' },

  // Stats view
  statsView: {},
  revCard: { backgroundColor: COLORS.white, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  revLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: FONT.bold, textTransform: 'uppercase', letterSpacing: 0.5 },
  revVal: { fontSize: 28, fontWeight: FONT.black, color: COLORS.text, marginVertical: 8 },
  
  revGrid: { flexDirection: 'row', gap: 12, marginTop: 10, marginBottom: 24 },
  revGridItem: { flex: 1, backgroundColor: COLORS.background, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: COLORS.borderLight },
  revGridLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: FONT.bold, textTransform: 'uppercase' },
  revGridVal: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text, marginTop: 2 },

  chartContainer: { borderTopWidth: 1, borderTopColor: COLORS.borderLight, paddingTop: 20 },
  chartTitle: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 16 },
  chartPlaceholder: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 100, marginTop: 10 },
  chartBarCol: { alignItems: 'center', gap: 6 },
  bar: { width: 14, borderRadius: 7 },
  chartDayText: { fontSize: 9, color: COLORS.textMuted, fontWeight: FONT.bold },

  // Business launch setup
  setupContainer: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 22, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md },
  setupHero: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: COLORS.brown100 },
  setupImageCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.brown50, borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed', overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  setupImage: { width: '100%', height: '100%' },
  setupImagePlaceholder: {},
  setupHeroText: { flex: 1 },
  setupHeroTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  setupHeroSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  setupForm: { gap: 16 },
  setupInputGroup: {},
  setupLabel: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.textMuted, marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  compactInputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brown50, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, height: 48 },
  inputIcon: { marginRight: 10 },
  compactInput: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: FONT.medium },
  setupLaunchBtn: { backgroundColor: COLORS.primary, height: 52, borderRadius: RADIUS.lg, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 8, ...SHADOW.md },
  setupLaunchBtnText: { color: '#fff', fontSize: 15, fontWeight: FONT.bold },
});
