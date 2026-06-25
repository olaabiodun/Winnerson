import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert, Dimensions, FlatList, Image, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import Animated, {
  FadeInDown, FadeInRight, FadeInUp,
  useAnimatedStyle, useSharedValue, withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, SHADOW } from '../../constants/theme';
import { useApp, BusRoute } from '@/contexts/AppContext';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';
import { GlobalFilterModal } from '@/components/GlobalFilterModal';

const POPULAR = [
  { from: 'Lagos', to: 'Ibadan' },
  { from: 'Abuja', to: 'Lagos' },
  { from: 'Kano', to: 'Abuja' },
];

function QuickRoute({ from, to, onPress }: { from: string; to: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={s.quickChip}>
      <Text style={s.quickText}>{from}</Text>
      <MaterialCommunityIcons name="arrow-right" size={12} color={COLORS.brown300} />
      <Text style={s.quickText}>{to}</Text>
    </Pressable>
  );
}

function BusCard({ item, index, onBook }: { item: BusRoute; index: number; onBook: (r: BusRoute) => void }) {
  const almostFull = item.seatsLeft <= 3;
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View entering={FadeInDown.delay(80 + index * 70).springify()} style={animStyle}>
      <Pressable
        style={s.card}
        onPressIn={() => { scale.value = withSpring(0.98); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => onBook(item)}
      >
        <View style={s.cardInner}>
          <View style={s.cardHeader}>
            <View style={s.busTypeBadge}>
              <MaterialCommunityIcons name="bus" size={10} color={COLORS.textSecond} />
              <Text style={s.busTypeText}>{item.busType}</Text>
            </View>
            <Text style={s.priceText}>₦{item.price.toLocaleString()}</Text>
          </View>

          <View style={s.routeBlock}>
            <View style={s.routeRow}>
                <View style={s.routeCol}>
                    <Text style={s.routeTime}>{item.departureTime}</Text>
                    <Text style={s.routeCity}>{item.from}</Text>
                    <View style={s.driverMini}>
                      <MaterialCommunityIcons name="account-tie" size={12} color={COLORS.textSub} />
                      <Text style={s.driverMiniName}>{item.driverName || 'Verified Driver'}</Text>
                      {item.vehicle?.model && (
                        <>
                          <View style={s.dot} />
                          <Text style={s.driverMiniName}>{item.vehicle.model}</Text>
                        </>
                      )}
                    </View>
                </View>
                <View style={s.routeMiddle}>
                    <View style={s.routeLine} />
                    <MaterialCommunityIcons name="chevron-right" size={12} color={COLORS.brown300} />
                    <View style={s.routeLine} />
                </View>
                <View style={[s.routeCol, { alignItems: 'flex-end' }]}>
                    <Text style={s.routeTime}>{item.arrivalTime}</Text>
                    <Text style={s.routeCity}>{item.to}</Text>
                </View>
            </View>
          </View>

          <View style={s.cardFooter}>
            <View style={s.infoGroup}>
              <MaterialCommunityIcons name="account-group" size={14} color={almostFull ? COLORS.red : COLORS.textSecond} />
              <Text style={[s.footerText, almostFull && { color: COLORS.red, fontWeight: FONT.bold }]}>
                {item.seatsLeft} seats left
              </Text>
            </View>
            <View style={s.infoGroup}>
              <MaterialCommunityIcons name="star" size={14} color={COLORS.amber} />
              <Text style={s.footerText}>{item.rating?.toFixed(1) || '4.5'} ({item.reviews || (Math.floor(Math.random() * 50) + 10)}+)</Text>
            </View>
            <View 
              style={[s.bookBtn, item.seatsLeft === 0 && s.bookBtnFull]} 
            >
              <Text style={s.bookBtnText}>{item.seatsLeft === 0 ? 'Full' : 'Book Now'}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function BusesScreen() {
  const insets = useSafeAreaInsets();
  const [selectedBus, setSelectedBus] = useState<BusRoute | null>(null);
  const [sortBy, setSortBy] = useState<'price' | 'seats' | 'rating'>('price');
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const { allRoutes, bookTicket, globalSearchQuery, setGlobalSearchQuery, activeGlobalFilter, loadingRoutes, user } = useApp();
  const [selectedCard, setSelectedCard] = useState<any>(null);

  React.useEffect(() => {
    if (user?.paymentMethods?.length > 0) {
      setSelectedCard(user.paymentMethods[0]);
    }
  }, [user]);

  const filtered = useMemo(() => {
    let base = allRoutes;
    if (globalSearchQuery.trim()) {
      const q = globalSearchQuery.toLowerCase();
      base = base.filter(r =>
        r.from.toLowerCase().includes(q) ||
        r.to.toLowerCase().includes(q)
      );
    }
    
    // Global filters
    if (activeGlobalFilter === 'rating') {
      base = base.filter(r => r.rating >= 4.8);
    }
    
    if (sortBy === 'price') return [...base].sort((a, b) => a.price - b.price);
    if (sortBy === 'seats') return [...base].sort((a, b) => b.seatsLeft - a.seatsLeft);
    return [...base].sort((a, b) => b.rating - a.rating);
  }, [globalSearchQuery, sortBy, allRoutes, activeGlobalFilter]);

  const handleBook = (route: BusRoute) => {
    setSelectedBus(route);
  };

  const confirmBooking = async () => {
    if (!selectedBus) return;
    try {
      const randomSeat = Math.floor(Math.random() * selectedBus.seats) + 1;
      await bookTicket(selectedBus.id, randomSeat.toString());
      setSelectedBus(null);
      Alert.alert('Success', 'Your ticket has been booked! Check your tickets section.');
    } catch (err: any) {
      Alert.alert('Booking Failed', err.message || 'Could not complete booking. Please try again.');
    }
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      {loadingRoutes && (
        <View style={s.loadingOverlay}>
          <Text style={s.loadingText}>Fetching available buses...</Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={r => r.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* ── Header ── */}
            <Animated.View entering={FadeInDown.delay(50)} style={[s.header, { paddingTop: insets.top + 8 }]}>
              <View style={s.headerTop}>
                <View>
                  <Text style={s.headerEyebrow}>Travel Nigeria</Text>
                  <Text style={s.headerTitle}>Available Buses</Text>
                </View>
                <View style={s.headerActions}>
                  <Pressable style={s.iconBtn}>
                    <MaterialCommunityIcons name="bell-outline" size={20} color={COLORS.text} />
                  </Pressable>
                  <Pressable 
                    style={s.iconBtn}
                    onPress={() => setShowAppSwitcher(true)}
                  >
                    <MaterialCommunityIcons name="apps" size={22} color={COLORS.primary} />
                  </Pressable>
                </View>
              </View>

              {/* Search */}
              <Animated.View entering={FadeInDown.delay(100)} style={s.searchRow}>
                <View style={s.searchBar}>
                  <MaterialCommunityIcons name="magnify" size={18} color={COLORS.textMuted} />
                  <TextInput
                    style={s.searchInput}
                    placeholder="Search city e.g. Lagos, Ibadan..."
                    placeholderTextColor={COLORS.textMuted}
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
                </Pressable>
              </Animated.View>
            </Animated.View>

            {/* ── Hero Banner ── */}
            <Animated.View entering={FadeInDown.delay(150)} style={s.heroBanner}>
              <Image
                source={require('../../assets/images/food.png')}
                style={s.heroImage}
                resizeMode="cover"
              />
              <View style={s.heroOverlay} />
              <View style={s.heroContent}>
                <View style={s.heroBadge}>
                  <MaterialCommunityIcons name="bus-clock" size={11} color="#fff" />
                  <Text style={s.heroBadgeText}>VERIFIED ROUTES</Text>
                </View>
                <Text style={s.heroTitle}>Travel Safely{'\n'}Across Nigeria</Text>
                <Text style={s.heroSub}>Book your seat in seconds. Trusted drivers, AC buses.</Text>
                <View style={s.heroStats}>
                  <View style={s.heroStat}>
                    <Text style={s.heroStatVal}>50+</Text>
                    <Text style={s.heroStatLbl}>Routes</Text>
                  </View>
                  <View style={s.heroStatDivider} />
                  <View style={s.heroStat}>
                    <Text style={s.heroStatVal}>4.8★</Text>
                    <Text style={s.heroStatLbl}>Avg Rating</Text>
                  </View>
                  <View style={s.heroStatDivider} />
                  <View style={s.heroStat}>
                    <Text style={s.heroStatVal}>12k+</Text>
                    <Text style={s.heroStatLbl}>Passengers</Text>
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* ── Stats strip ── */}
            <Animated.View entering={FadeInDown.delay(180)} style={s.statsStrip}>
              {[
                { icon: 'shield-check', label: 'Verified Drivers', color: COLORS.green },
                { icon: 'snowflake', label: 'AC Available', color: COLORS.accent },
                { icon: 'lock', label: 'Secure Booking', color: COLORS.primary },
              ].map((stat, i) => (
                <View key={i} style={s.statItemStrip}>
                  <MaterialCommunityIcons name={stat.icon as any} size={13} color={stat.color} />
                  <Text style={s.statTextStrip}>{stat.label}</Text>
                </View>
              ))}
            </Animated.View>

            {/* ── Popular Routes ── */}
            <Animated.View entering={FadeInDown.delay(200)}>
              <View style={s.sectionHeader}>
                <View style={s.sectionTitleRow}>
                  <MaterialCommunityIcons name="fire" size={15} color={COLORS.amber} />
                  <Text style={s.sectionTitle}>Popular Routes</Text>
                </View>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.quickScroll}>
                {POPULAR.map((r, i) => (
                  <Animated.View key={i} entering={FadeInRight.delay(220 + i * 60)}>
                    <QuickRoute
                      from={r.from}
                      to={r.to}
                      onPress={() => setGlobalSearchQuery(r.from)}
                    />
                  </Animated.View>
                ))}
              </ScrollView>
            </Animated.View>

            {/* ── Sort chips ── */}
            <View style={s.sortHeader}>
              <Text style={s.sectionTitle}>
                {filtered.length} {filtered.length === 1 ? 'Bus' : 'Buses'} Available
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.sortScroll}>
                {([
                  { key: 'price', label: 'Cheapest', icon: 'cash' },
                  { key: 'seats', label: 'Most Seats', icon: 'seat' },
                  { key: 'rating', label: 'Top Rated', icon: 'star' },
                ] as const).map(chip => (
                  <Pressable
                    key={chip.key}
                    onPress={() => setSortBy(chip.key)}
                    style={[s.sortChip, sortBy === chip.key && s.sortChipActive]}
                  >
                    <MaterialCommunityIcons
                      name={chip.icon as any}
                      size={12}
                      color={sortBy === chip.key ? '#fff' : COLORS.textMuted}
                    />
                    <Text style={[s.sortChipText, sortBy === chip.key && s.sortChipTextActive]}>
                      {chip.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </>
        }
        renderItem={({ item, index }) => (
          <View style={{ paddingHorizontal: 14 }}>
            <BusCard item={item} index={index} onBook={handleBook} />
          </View>
        )}
        ListEmptyComponent={
          <Animated.View entering={FadeInUp} style={s.emptyState}>
            <MaterialCommunityIcons name="bus-alert" size={60} color={COLORS.border} />
            <Text style={s.emptyTitle}>No buses found</Text>
            <Text style={s.emptySub}>Try searching a different city</Text>
            <Pressable style={s.clearBtn} onPress={() => setGlobalSearchQuery('')}>
              <Text style={s.clearBtnText}>Clear Search</Text>
            </Pressable>
          </Animated.View>
        }
      />
      <AppSwitcherModal 
        visible={showAppSwitcher} 
        onClose={() => setShowAppSwitcher(false)} 
        currentRole="passenger" 
      />

      <GlobalFilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
      />

      {/* Bus Detail Modal */}
      <Modal visible={!!selectedBus} transparent animationType="fade">
        <Pressable style={s.modalOverlay} onPress={() => setSelectedBus(null)} />
        <Animated.View entering={FadeInUp} style={[s.modalSheet, { paddingBottom: insets.bottom + 20 }]}>
          <View style={s.modalHandle} />
          {selectedBus && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={s.modalHeader}>
                <View>
                  <Text style={s.modalTitle}>{selectedBus.from} to {selectedBus.to}</Text>
                  <Text style={s.modalSub}>{selectedBus.busType} • {selectedBus.duration}</Text>
                </View>
                <Pressable style={s.modalClose} onPress={() => setSelectedBus(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={COLORS.text} />
                </Pressable>
              </View>

              <View style={s.modalRouteCard}>
                <View style={s.modalTimeRow}>
                  <View>
                    <Text style={s.modalTime}>{selectedBus.departureTime}</Text>
                    <Text style={s.modalCity}>{selectedBus.from}</Text>
                  </View>
                  <View style={s.modalRouteVisual}>
                    <View style={s.modalDot} />
                    <View style={s.modalLine} />
                    <MaterialCommunityIcons name="bus" size={18} color={COLORS.primary} />
                    <View style={s.modalLine} />
                    <View style={s.modalDot} />
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={s.modalTime}>{selectedBus.arrivalTime}</Text>
                    <Text style={s.modalCity}>{selectedBus.to}</Text>
                  </View>
                </View>
              </View>

              <View style={s.modalInfoGrid}>
                <View style={s.modalInfoItem}>
                  <Text style={s.modalInfoLabel}>DRIVER</Text>
                  <Text style={s.modalInfoVal}>{selectedBus.driverName}</Text>
                </View>
                <View style={s.modalInfoItem}>
                  <Text style={s.modalInfoLabel}>AVAILABILITY</Text>
                  <Text style={s.modalInfoVal}>{selectedBus.seatsLeft} Seats Left</Text>
                </View>
              </View>

              {selectedBus.vehicle && (
                <View style={s.vehicleSection}>
                  <Text style={s.amenitiesTitle}>Vehicle Information</Text>
                  <View style={s.vehicleBox}>
                    <View style={s.vehicleIcon}>
                      <MaterialCommunityIcons name="bus-side" size={24} color={COLORS.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.vehicleName}>{selectedBus.vehicle.model}</Text>
                      <Text style={s.vehiclePlate}>{selectedBus.vehicle.plate}</Text>
                    </View>
                    <View style={s.verifiedBadge}>
                      <MaterialCommunityIcons name="shield-check" size={14} color={COLORS.green} />
                      <Text style={s.verifiedText}>Verified</Text>
                    </View>
                  </View>
                </View>
              )}

              <View style={s.amenitiesBox}>
                <Text style={s.amenitiesTitle}>Bus Amenities</Text>
                <View style={s.amenitiesRow}>
                  {selectedBus.amenities && selectedBus.amenities.length > 0 ? (
                    selectedBus.amenities.map((am, i) => (
                      <View key={`${am}-${i}`} style={s.amenity}>
                        <MaterialCommunityIcons 
                          name={am.toLowerCase().includes('ac') ? 'snowflake' : am.toLowerCase().includes('wifi') ? 'wifi' : 'check-circle-outline' as any} 
                          size={16} 
                          color={COLORS.primary} 
                        />
                        <Text style={s.amenityText}>{am}</Text>
                      </View>
                    ))
                  ) : (
                    <>
                      <View key="fallback-ac" style={s.amenity}>
                        <MaterialCommunityIcons name="snowflake" size={16} color={COLORS.primary} />
                        <Text style={s.amenityText}>AC</Text>
                      </View>
                      <View key="fallback-verified" style={s.amenity}>
                        <MaterialCommunityIcons name="check-circle-outline" size={16} color={COLORS.primary} />
                        <Text style={s.amenityText}>Verified</Text>
                      </View>
                    </>
                  )}
                </View>
              </View>

              <View style={s.paymentSection}>
                <Text style={s.amenitiesTitle}>Payment Method</Text>
                {user?.paymentMethods?.length > 0 ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.cardScroll}>
                    {user.paymentMethods.map((card: any) => (
                      <Pressable 
                        key={card.id} 
                        onPress={() => setSelectedCard(card)}
                        style={[s.miniCard, selectedCard?.id === card.id && s.miniCardActive]}
                      >
                        <MaterialCommunityIcons 
                          name={card.brand === 'Visa' ? 'visa' : 'mastercard'} 
                          size={24} 
                          color={selectedCard?.id === card.id ? '#fff' : COLORS.text} 
                        />
                        <Text style={[s.miniCardText, selectedCard?.id === card.id && { color: '#fff' }]}>
                          •••• {card.last4}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : (
                  <Pressable style={s.noCardBtn} onPress={() => router.push('/payment-methods')}>
                    <MaterialCommunityIcons name="credit-card-plus-outline" size={20} color={COLORS.primary} />
                    <Text style={s.noCardText}>Add Payment Method</Text>
                  </Pressable>
                )}
              </View>

              <View style={s.breakdownBox}>
                <View style={s.breakdownRow}>
                  <Text style={s.breakdownLabel}>Subtotal</Text>
                  <Text style={s.breakdownVal}>₦{selectedBus.price.toLocaleString()}</Text>
                </View>
                <View style={s.breakdownRow}>
                  <Text style={s.breakdownLabel}>Service Fee (10%)</Text>
                  <Text style={s.breakdownVal}>₦{(selectedBus.price * 0.1).toLocaleString()}</Text>
                </View>
                <View style={[s.breakdownRow, s.totalRow]}>
                  <Text style={s.totalLabel}>Total Price</Text>
                  <Text style={s.totalVal}>₦{(selectedBus.price * 1.1).toLocaleString()}</Text>
                </View>
              </View>

              <View style={s.priceFooter}>
                <View>
                  <Text style={s.priceLabel}>Secure Payment</Text>
                  <Text style={s.modalPrice}>₦{(selectedBus.price * 1.1).toLocaleString()}</Text>
                </View>
                <Pressable 
                  style={[s.confirmBtn, selectedBus.seatsLeft === 0 && { backgroundColor: COLORS.border }]} 
                  onPress={confirmBooking}
                  disabled={selectedBus.seatsLeft === 0}
                >
                  <Text style={s.confirmBtnText}>{selectedBus.seatsLeft === 0 ? 'Bus Full' : 'Book Now'}</Text>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </Animated.View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },

  /* Header */
  header: {
    backgroundColor: COLORS.surface, paddingHorizontal: 16, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 14,
  },
  headerEyebrow: { fontSize: 12, color: COLORS.textMuted, fontWeight: FONT.medium },
  headerTitle: { fontSize: 22, fontWeight: FONT.bold, color: COLORS.text, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.brown50, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },

  /* Search */
  searchRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 6, marginTop: 14 },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.brown50, borderRadius: 12, paddingHorizontal: 7,
    height: 44, borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  filterBtn: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: COLORS.brown800, justifyContent: 'center', alignItems: 'center',
  },

  /* Hero Banner */
  heroBanner: {
    height: 180,
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 10,
    backgroundColor: COLORS.brown800,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  heroContent: {
    ...StyleSheet.absoluteFillObject,
    padding: 16,
    justifyContent: 'center',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  heroBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: FONT.bold,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: FONT.bold,
    lineHeight: 28,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 4,
    fontWeight: FONT.medium,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  heroStat: {
    alignItems: 'flex-start',
  },
  heroStatVal: {
    color: '#fff',
    fontSize: 14,
    fontWeight: FONT.bold,
  },
  heroStatLbl: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: FONT.medium,
  },
  heroStatDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },

  /* Stats Strip */
  statsStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  statItemStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statTextStrip: {
    fontSize: 11,
    color: COLORS.textSub,
    fontWeight: FONT.medium,
  },

  /* Sort Header */
  sortHeader: {
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  sortScroll: {
    marginTop: 10,
    gap: 8,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortChipActive: {
    backgroundColor: COLORS.brown800,
    borderColor: COLORS.brown800,
  },
  sortChipText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
  },
  sortChipTextActive: {
    color: '#fff',
    fontWeight: FONT.bold,
  },

  quickScroll: {
    paddingHorizontal: 16,
    gap: 10,
    marginTop: 4,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickText: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: FONT.medium,
  },

  /* Sections */
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16, marginTop: 20, marginBottom: 10,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },

  /* Card */
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16, marginBottom: 12,
    borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  cardInner: { padding: 12 },
  cardHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 10 
  },
  busTypeBadge: {
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4,
    backgroundColor: COLORS.brown50,
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 8,
  },
  busTypeText: { fontSize: 10, fontWeight: FONT.bold, color: COLORS.textSecond },

  /* Route block */
  routeBlock: {
    backgroundColor: COLORS.brown50, 
    borderRadius: 12, 
    padding: 10,
    marginBottom: 10,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  routeCol: { flex: 1 },
  routeCity: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  routeTime: { fontSize: 11, color: COLORS.textMuted, marginBottom: 2 },
  routeMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  routeLine: {
    width: 20,
    height: 1,
    backgroundColor: COLORS.brown300,
  },
  driverMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  driverMiniName: {
    fontSize: 10,
    color: COLORS.textSub,
    fontWeight: FONT.medium,
  },

  /* Footer */
  cardFooter: {
    flexDirection: 'row', 
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  infoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: 11,
    color: COLORS.textSecond,
    fontWeight: FONT.medium,
  },
  priceText: { fontSize: 15, fontWeight: FONT.black, color: COLORS.text },
  bookBtn: {
    backgroundColor: COLORS.brown800,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bookBtnFull: { backgroundColor: COLORS.brown300 },
  bookBtnText: { fontSize: 12, fontWeight: FONT.bold, color: '#fff' },

  /* Empty */
  emptyState: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.textSecond, marginTop: 16 },
  emptySub: { fontSize: 13, color: COLORS.textMuted, marginTop: 6 },
  clearBtn: {
    marginTop: 20, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: COLORS.brown800, borderRadius: 14,
  },
  clearBtnText: { color: '#fff', fontWeight: FONT.bold, fontSize: 14 },

  loadingOverlay: { padding: 20, alignItems: 'center', backgroundColor: COLORS.brown50 },
  loadingText: { fontSize: 13, color: COLORS.primary, fontWeight: FONT.medium },

  /* Modal */
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '90%' },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text },
  modalSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  modalClose: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.brown50, justifyContent: 'center', alignItems: 'center' },
  modalRouteCard: { backgroundColor: COLORS.brown50, borderRadius: 24, padding: 20, marginBottom: 24 },
  modalTimeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTime: { fontSize: 20, fontWeight: FONT.black, color: COLORS.text },
  modalCity: { fontSize: 14, color: COLORS.textSub, marginTop: 4 },
  modalRouteVisual: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  modalDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.border },
  modalLine: { flex: 1, height: 1, backgroundColor: COLORS.border, borderStyle: 'dashed' },
  modalInfoGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  modalInfoItem: { flex: 1, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 16 },
  modalInfoLabel: { fontSize: 10, fontWeight: FONT.bold, color: COLORS.textMuted, letterSpacing: 1, marginBottom: 4 },
  modalInfoVal: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  amenitiesBox: { marginBottom: 32 },
  amenitiesTitle: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 12 },
  amenitiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  amenity: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.brown50, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  amenityText: { fontSize: 12, fontWeight: FONT.medium, color: COLORS.textSub },
  priceFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: COLORS.borderLight, paddingTop: 20 },
  priceLabel: { fontSize: 12, color: COLORS.textMuted },
  modalPrice: { fontSize: 24, fontWeight: FONT.black, color: COLORS.text },
  confirmBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 32, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: COLORS.border, marginHorizontal: 4 },
  vehicleSection: { marginBottom: 24 },
  vehicleBox: { 
    flexDirection: 'row', alignItems: 'center', gap: 12, 
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, 
    padding: 12, borderRadius: 16 
  },
  vehicleIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.brown50, justifyContent: 'center', alignItems: 'center' },
  vehicleName: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  vehiclePlate: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  verifiedText: { fontSize: 10, fontWeight: FONT.bold, color: COLORS.green },
  paymentSection: { marginBottom: 24 },
  cardScroll: { gap: 10 },
  miniCard: { 
    flexDirection: 'row', alignItems: 'center', gap: 8, 
    paddingHorizontal: 12, paddingVertical: 10, 
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.white
  },
  miniCardActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  miniCardText: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.text },
  noCardBtn: { 
    flexDirection: 'row', alignItems: 'center', gap: 10, 
    padding: 16, borderRadius: 16, borderWidth: 1, 
    borderColor: COLORS.primary, borderStyle: 'dashed' 
  },
  noCardText: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.primary },
  breakdownBox: { backgroundColor: COLORS.brown50, borderRadius: 20, padding: 16, marginBottom: 24 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  breakdownLabel: { fontSize: 13, color: COLORS.textSub },
  breakdownVal: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.text },
  totalRow: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  totalLabel: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  totalVal: { fontSize: 16, fontWeight: FONT.black, color: COLORS.primary },
});
