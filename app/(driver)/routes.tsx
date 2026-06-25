import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Dimensions, FlatList, Image, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import Animated, {
  FadeInDown, FadeInRight, FadeInUp,
  useAnimatedStyle, useSharedValue, withSpring,
} from 'react-native-reanimated';
import { Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SHADOW, UserRole } from '../../constants/theme';
import { useApp, BusRoute } from '@/contexts/AppContext';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';
import { TimePickerModal } from '@/components/TimePickerModal';

const { width: W, height: H } = Dimensions.get('window');
const V = COLORS.driverAccent; // violet

// ─── Status Config ────────────────────────────────────────────────────────────
const STATUS_CFG: Record<string, { bg: string; fg: string; label: string }> = {
  scheduled: { bg: COLORS.brown100, fg: V,           label: 'Scheduled' },
  active:    { bg: COLORS.brown100, fg: V,           label: '● On Road' },
  completed: { bg: '#F1F5F9', fg: '#475569',   label: 'Completed' },
  cancelled: { bg: '#FEE2E2', fg: '#dc2626',   label: 'Cancelled' },
};

// Shared AppSwitcherModal is now used


// ─── Compact Trip Tile ────────────────────────────────────────────────────────
function TripTile({ item, index, onStatusUpdate }: { item: BusRoute; index: number; onStatusUpdate: (id: string, s: BusRoute['status']) => void }) {
  const cfg = STATUS_CFG[item.status] || STATUS_CFG.scheduled;
  const pct = Math.round(((item.seats - item.seatsLeft) / item.seats) * 100);
  const isActive = item.status === 'active';
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleAction = () => {
    if (item.status === 'scheduled') onStatusUpdate(item.id, 'active');
    else if (item.status === 'active') onStatusUpdate(item.id, 'completed');
  };

  return (
    <Animated.View
      entering={FadeInRight.delay(60 + index * 70).springify()}
      style={animStyle}
    >
      <Pressable
        style={[s.tile, isActive && s.tileActive]}
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => router.push({ pathname: '/(driver)/passengers', params: { routeId: item.id } })}
      >
        <View style={s.tileLeft}>
          <View style={[s.routeDot, { backgroundColor: V }]} />
          <View style={[s.routeStick, isActive && { backgroundColor: V }]} />
          <MaterialCommunityIcons name="bus" size={13} color={isActive ? V : V} />
          <View style={[s.routeStick, isActive && { backgroundColor: V }]} />
          <View style={[s.routeDot, { backgroundColor: V }]} />
        </View>

        <View style={s.tileBody}>
          <View style={s.tileRouteRow}>
            <Text style={s.tileCity}>{item.from}</Text>
            <Text style={s.tileDuration}>3h 30m</Text>
            <Text style={s.tileCity}>{item.to}</Text>
          </View>

          <View style={s.tileTimes}>
            <Text style={s.tileTime}>{item.departureTime}</Text>
            <View style={[s.tileBadge, { backgroundColor: cfg.bg }]}>
              <Text style={[s.tileBadgeText, { color: cfg.fg }]}>{cfg.label}</Text>
            </View>
            <Text style={s.tileTime}>{item.arrivalTime}</Text>
          </View>

          <View style={s.tileMeta}>
            <View style={s.tileMetaRow}>
              <MaterialCommunityIcons name="bus-side" size={11} color={COLORS.textMuted} />
              <Text style={s.tileMetaText}>{item.busType}</Text>
            </View>
            <View style={s.tileMetaRow}>
              <MaterialCommunityIcons name="account-group" size={11} color={COLORS.textMuted} />
              <Text style={s.tileMetaText}>{item.seats - item.seatsLeft}/{item.seats}</Text>
            </View>
          </View>

          <View style={s.occRow}>
            <View style={s.occBar}>
              <View style={[s.occFill, {
                width: `${pct}%`,
                backgroundColor: pct >= 90 ? V : pct >= 50 ? COLORS.amber : V,
              }]} />
            </View>
            <Text style={s.occPct}>{pct}% full</Text>
          </View>
        </View>

        <View style={s.tileRight}>
          <Text style={s.tilePrice}>₦{(item.price / 1000).toFixed(1)}k</Text>
          <Text style={s.tilePriceSub}>per seat</Text>
          <View style={s.tileDiv} />
          <Pressable 
            style={[s.tileAction, { backgroundColor: isActive ? COLORS.amber : item.status === 'completed' ? COLORS.brown400 : V }]}
            onPress={handleAction}
          >
            <MaterialCommunityIcons
              name={isActive ? 'stop-circle' : item.status === 'completed' ? 'eye' : 'play-circle'}
              size={14}
              color="#fff"
            />
            <Text style={s.tileActionText}>
              {isActive ? 'End' : item.status === 'completed' ? 'View' : 'Start'}
            </Text>
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function DriverRoutes() {
  const insets = useSafeAreaInsets();
  const { userName, role, myRoutes, addRoute, updateRouteStatus, user } = useApp();
  
  const [showAdd, setShowAdd] = useState(false);
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  // Form State
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [price, setPrice] = useState('');
  const [seats, setSeats] = useState('');
  const [depTime, setDepTime] = useState('');
  const [busType, setBusType] = useState('AC Luxury');

  const stats = useMemo(() => ({
    total:     myRoutes.length,
    active:    myRoutes.filter(r => r.status === 'active').length,
    scheduled: myRoutes.filter(r => r.status === 'scheduled').length,
    revenue:   myRoutes.filter(r => r.status === 'completed').reduce((s, r) => s + (r.price * (r.seats - r.seatsLeft)), 0),
  }), [myRoutes]);

  const handlePostRoute = () => {
    if (!from || !to || !price || !seats || !depTime) return;
    
    addRoute({
      driver: {
        _id: (user._id || user.id || 'current-user') as string,
        name: user.name || userName,
      },
      driverName: user.name || userName,
      from,
      to,
      price: parseInt(price),
      seats: parseInt(seats),
      seatsLeft: parseInt(seats),
      departureTime: depTime,
      arrivalTime: 'TBD',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      busType,
      rating: 5.0,
      duration: '3h 00m',
      vehicle: user.vehicle ? {
        model: user.vehicle.model,
        plate: user.vehicle.label || user.vehicle.plate,
      } : undefined,
    });

    setShowAdd(false);
    // Clear form
    setFrom(''); setTo(''); setPrice(''); setSeats(''); setDepTime('');
  };

  return (
    <View style={s.root}>
      <StatusBar style="light" />

      <FlatList
        data={myRoutes}
        keyExtractor={(r, index) => r.id || (r as any)._id || `route-${index}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <View>
            <View style={[s.hero, { paddingTop: insets.top + 12 }]}>
              <View style={s.heroScrim} />

              <View style={s.heroTopBar}>
                <View>
                  <Text style={s.heroEyebrow}>Driver Dashboard</Text>
                  <Text style={s.heroName}>{userName || 'Emeka Okafor'} </Text>
                </View>
                <View style={s.heroActions}>
                  <Pressable style={s.heroIconBtn} onPress={() => router.push('/notifications')}>
                    <MaterialCommunityIcons name="bell-outline" size={18} color="#fff" />
                  </Pressable>
                  <Pressable style={s.heroIconBtn} onPress={() => setShowAppSwitcher(true)}>
                    <MaterialCommunityIcons name="apps" size={18} color="#fff" />
                  </Pressable>
                </View>
              </View>

              <View style={s.heroEarnings}>
                <View>
                  <Text style={s.heroEarningsLabel}>TOTAL REVENUE</Text>
                  <Text style={s.heroEarningsVal}>₦{stats.revenue.toLocaleString()}</Text>
                </View>
              </View>

              <View style={s.heroStats}>
                {[
                  { val: stats.total,     label: 'Total',     icon: 'map-marker-path', col: '#fff' },
                  { val: stats.active,    label: 'On Road',   icon: 'bus-clock',       col: '#fff' },
                  { val: stats.scheduled, label: 'Upcoming',  icon: 'calendar',        col: '#fff' },
                ].map((s2, i) => (
                  <Animated.View key={s2.label} entering={FadeInUp.delay(100 + i * 60)} style={s.heroStatItem}>
                    <MaterialCommunityIcons name={s2.icon as any} size={14} color={s2.col} />
                    <Text style={[s.heroStatVal, { color: s2.col }]}>{s2.val}</Text>
                    <Text style={s.heroStatLabel}>{s2.label}</Text>
                  </Animated.View>
                ))}
              </View>
            </View>

            <Animated.View entering={FadeInDown.delay(100)} style={s.postSection}>
              <Text style={s.postLabel}>MY TRIPS ({myRoutes.length})</Text>
              <Pressable 
                style={s.postBtn} 
                onPress={() => {
                  if (!user.vehicle || !user.vehicle.model) {
                    Alert.alert(
                      'Vehicle Required',
                      'Please add your vehicle details before posting a new route.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Add Vehicle', onPress: () => router.push('/vehicle-details') }
                      ]
                    );
                  } else {
                    setShowAdd(true);
                  }
                }}
              >
                <MaterialCommunityIcons name="plus" size={15} color="#fff" />
                <Text style={s.postBtnText}>Post Route</Text>
              </Pressable>
            </Animated.View>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={s.tileWrap}>
            <TripTile item={item} index={index} onStatusUpdate={updateRouteStatus} />
          </View>
        )}
        ListEmptyComponent={
          <View style={{ padding: 40, alignItems: 'center' }}>
            <MaterialCommunityIcons name="bus-alert" size={48} color={COLORS.brown200} />
            <Text style={{ color: COLORS.textMuted, marginTop: 10, fontWeight: FONT.medium }}>No routes posted yet</Text>
          </View>
        }
      />

      <Modal visible={showAdd} transparent animationType="fade">
        <Pressable style={s.overlay} onPress={() => setShowAdd(false)} />
        <Animated.View entering={FadeInUp} style={[s.sheet, { paddingBottom: insets.bottom + 20 }]}>
          <View style={s.sheetHandle} />
          <View style={s.sheetTop}>
            <View>
              <Text style={s.sheetTitle}>Post New Route</Text>
              <Text style={s.sheetSub}>Fill the details below to start receiving bookings</Text>
            </View>
            <Pressable style={s.closeBtn} onPress={() => setShowAdd(false)}>
              <MaterialCommunityIcons name="close" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={s.fieldRow}>
              <View style={s.field}>
                <Text style={s.fieldLabel}>From</Text>
                <TextInput 
                  style={s.fieldInput} 
                  placeholder="Origin city" 
                  placeholderTextColor={COLORS.textMuted}
                  value={from}
                  onChangeText={setFrom}
                />
              </View>
              <View style={s.fieldArrow}>
                <MaterialCommunityIcons name="swap-horizontal" size={20} color={V} />
              </View>
              <View style={s.field}>
                <Text style={s.fieldLabel}>To</Text>
                <TextInput 
                  style={s.fieldInput} 
                  placeholder="Destination" 
                  placeholderTextColor={COLORS.textMuted}
                  value={to}
                  onChangeText={setTo}
                />
              </View>
            </View>
            <View style={s.fieldRow}>
              <View style={s.field}>
                <Text style={s.fieldLabel}>Price (₦)</Text>
                <TextInput 
                  style={s.fieldInput} 
                  placeholder="3,500" 
                  keyboardType="numeric" 
                  placeholderTextColor={COLORS.textMuted}
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
              <View style={s.field}>
                <Text style={s.fieldLabel}>Seats</Text>
                <TextInput 
                  style={s.fieldInput} 
                  placeholder="18" 
                  keyboardType="numeric" 
                  placeholderTextColor={COLORS.textMuted}
                  value={seats}
                  onChangeText={setSeats}
                />
              </View>
            </View>
            <View style={{ marginBottom: 16 }}>
              <Text style={s.fieldLabel}>Departure Time</Text>
              <Pressable style={s.timeInput} onPress={() => setShowTimePicker(true)}>
                <MaterialCommunityIcons name="clock-outline" size={18} color={V} />
                <Text style={[s.timeInputText, !depTime && { color: COLORS.textMuted }]}>
                  {depTime || 'Select Time'}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={16} color={COLORS.textMuted} />
              </Pressable>
            </View>
            <View style={{ marginBottom: 24 }}>
              <Text style={s.fieldLabel}>Vehicle Class</Text>
              <View style={s.chipRow}>
                {['Standard', 'AC Luxury', 'Executive'].map(t => (
                  <Pressable key={t} onPress={() => setBusType(t)} style={[s.chip, busType === t && s.chipActive]}>
                    <Text style={[s.chipText, busType === t && s.chipTextActive]}>{t}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Pressable style={s.submitBtn} onPress={handlePostRoute}>
              <MaterialCommunityIcons name="check-decagram" size={18} color="#fff" />
              <Text style={s.submitText}>Confirm & Post Route</Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      </Modal>
      <AppSwitcherModal 
        visible={showAppSwitcher} 
        onClose={() => setShowAppSwitcher(false)} 
        currentRole="driver" 
      />

      <TimePickerModal
        visible={showTimePicker}
        onClose={() => setShowTimePicker(false)}
        onSelect={(time) => setDepTime(time)}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.brown50 },

  /* Hero */
  hero: { height: 260, paddingHorizontal: 18, paddingBottom: 18, justifyContent: 'space-between' },
  heroScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(62,47,40,0.85)' },
  heroTopBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroEyebrow: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: FONT.medium, letterSpacing: 0.5 },
  heroName: { fontSize: 20, fontWeight: FONT.bold, color: '#fff', marginTop: 2 },
  heroActions: { flexDirection: 'row', gap: 8 },
  heroIconBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  heroEarnings: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
  },
  heroEarningsLabel: { fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: FONT.bold, letterSpacing: 1 },
  heroEarningsVal: { fontSize: 28, fontWeight: FONT.black, color: '#fff', marginTop: 2 },
  heroStats: { flexDirection: 'row', gap: 0 },
  heroStatItem: { flex: 1, alignItems: 'center', gap: 3 },
  heroStatVal: { fontSize: 18, fontWeight: FONT.black },
  heroStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.5)', fontWeight: FONT.medium },

  /* Post section */
  postSection: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  postLabel: { fontSize: 11, fontWeight: FONT.bold, color: COLORS.textMuted, letterSpacing: 0.8 },
  postBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: V, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: RADIUS.md,
    ...SHADOW.sm,
  },
  postBtnText: { fontSize: 12, fontWeight: FONT.bold, color: '#fff' },

  /* Tile */
  tileWrap: { paddingHorizontal: 16, marginBottom: 10 },
  tile: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    flexDirection: 'row', alignItems: 'stretch',
    borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.07, shadowRadius: 10 },
      android: { elevation: 3 },
    }),
  },
  tileActive: { borderColor: V + '40', backgroundColor: COLORS.brown50 },

  tileLeft: {
    width: 36, backgroundColor: COLORS.brown50,
    alignItems: 'center', paddingVertical: 14,
    justifyContent: 'center', gap: 4,
    borderRightWidth: 1, borderRightColor: COLORS.borderLight,
  },
  routeDot: { width: 9, height: 9, borderRadius: 5 },
  routeStick: { width: 2, flex: 1, backgroundColor: COLORS.brown200, borderRadius: 1, maxHeight: 20 },

  tileBody: { flex: 1, paddingHorizontal: 12, paddingVertical: 12 },
  tileRouteRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  tileCity: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  tileDuration: { fontSize: 10, color: COLORS.textMuted, fontWeight: FONT.medium, backgroundColor: COLORS.brown100, paddingHorizontal: 7, paddingVertical: 2, borderRadius: RADIUS.full },
  tileTimes: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tileTime: { fontSize: 11, color: COLORS.textMuted, fontWeight: FONT.medium },
  tileBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.full },
  tileBadgeText: { fontSize: 10, fontWeight: FONT.bold },
  tileMeta: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  tileMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  tileMetaText: { fontSize: 10, color: COLORS.textMuted },
  occRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  occBar: { flex: 1, height: 5, backgroundColor: COLORS.brown100, borderRadius: 3, overflow: 'hidden' },
  occFill: { height: '100%', borderRadius: 3 },
  occPct: { fontSize: 10, fontWeight: FONT.bold, color: COLORS.textSecond, minWidth: 42, textAlign: 'right' },

  tileRight: {
    width: 70, paddingVertical: 12, paddingHorizontal: 8,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.brown50, borderLeftWidth: 1, borderLeftColor: COLORS.borderLight,
    gap: 6,
  },
  tilePrice: { fontSize: 14, fontWeight: FONT.black, color: COLORS.text },
  tilePriceSub: { fontSize: 9, color: COLORS.textMuted, fontWeight: FONT.medium },
  tileDiv: { width: '70%', height: 1, backgroundColor: COLORS.border },
  tileAction: {
    width: 52, paddingVertical: 7, borderRadius: RADIUS.sm,
    alignItems: 'center', gap: 2,
  },
  tileActionText: { fontSize: 9, fontWeight: FONT.bold, color: '#fff' },

  /* Modal & Sheet */
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
    padding: 24, maxHeight: '88%',
  },
  sheetHandle: { width: 38, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  sheetTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  sheetTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  sheetSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3, maxWidth: W * 0.65 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.brown100, justifyContent: 'center', alignItems: 'center' },

  fieldRow: { flexDirection: 'row', gap: 12, marginBottom: 16, alignItems: 'flex-start' },
  field: { flex: 1 },
  fieldArrow: { marginTop: 32, alignItems: 'center' },
  fieldLabel: { fontSize: 11, fontWeight: FONT.bold, color: COLORS.textSecond, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  fieldInput: {
    backgroundColor: COLORS.brown50, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, height: 46, fontSize: 14, color: COLORS.text,
  },
  timeInput: {
    backgroundColor: COLORS.brown50, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, height: 46,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  timeInputText: { fontSize: 14, color: COLORS.text, flex: 1 },

  chipRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: RADIUS.md, backgroundColor: COLORS.brown100, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: V, borderColor: V },
  chipText: { fontSize: 12, fontWeight: FONT.semi, color: COLORS.textSecond },
  chipTextActive: { color: '#fff' },

  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: V, borderRadius: RADIUS.lg, height: 52,
    ...SHADOW.md,
  },
  submitText: { fontSize: 15, fontWeight: FONT.bold, color: '#fff' },
});
