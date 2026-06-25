import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams } from 'expo-router';
import React, { useState, useMemo } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View, Linking, Alert, Modal, ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT } from '../../constants/theme';

const A = COLORS.driverAccent;

const STATUS_CFG: Record<string, { bg: string; fg: string }> = {
  confirmed: { bg: COLORS.brown100, fg: COLORS.primary },
  boarded:   { bg: COLORS.brown100, fg: COLORS.primary },
  cancelled: { bg: '#FEE2E2', fg: '#991B1B' },
};

type Filter = 'all' | 'confirmed' | 'boarded' | 'cancelled';

export default function PassengersScreen() {
  const insets = useSafeAreaInsets();
  const { routeId } = useLocalSearchParams();
  const { driverPassengers, updateBookingStatus } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedPax, setSelectedPax] = useState<any | null>(null);

  const filtered = useMemo(() => {
    let list = driverPassengers.map(p => ({
      id: p._id || p.id,
      name: p.passenger?.name || 'Passenger',
      phone: p.passenger?.phone || 'No phone',
      email: p.passenger?.email || '',
      seats: p.seatNo ? 1 : 0, 
      seatNo: p.seatNo || 'TBD',
      bookingRef: p.bookingRef || 'N/A',
      routeId: p.route?._id || p.route?.id || p.route,
      route: `${p.route?.from} → ${p.route?.to}`,
      status: p.status === 'active' ? 'confirmed' : (p.status === 'used' ? 'boarded' : 'cancelled'),
      paidAt: new Date(p.createdAt).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' })
    }));

    if (routeId) {
      list = list.filter(p => p.routeId === routeId);
    }

    return filter === 'all' ? list : list.filter(p => p.status === filter);
  }, [driverPassengers, filter, routeId]);

  const totalSeats = useMemo(() => {
    return filtered.filter(p => p.status !== 'cancelled').length;
  }, [filtered]);

  const handleCall = (phone: string) => {
    if (phone === 'No phone') {
        Alert.alert('Unavailable', 'This passenger did not provide a phone number');
        return;
    }
    const url = `tel:${phone.replace(/\s/g, '')}`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
      else Alert.alert('Error', 'Calling is not supported on this device');
    });
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={s.title}>Passengers</Text>
          <Text style={s.subtitle}>{totalSeats} seats booked across routes</Text>
        </View>
      </View>

      {/* Filter */}
      <View style={s.filterRow}>
        {(['all', 'confirmed', 'boarded', 'cancelled'] as Filter[]).map(f => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[s.filterChip, filter === f && s.filterActive]}>
            <Text style={[s.filterText, filter === f && s.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentContainerStyle={{ padding: 14, paddingBottom: 100 }}
        renderItem={({ item, index }) => {
          const cfg = STATUS_CFG[item.status] || STATUS_CFG.confirmed;
          return (
            <Animated.View entering={FadeInDown.delay(index * 60)} style={[s.card, item.status === 'cancelled' && { opacity: 0.5 }]}>
              <Pressable onPress={() => setSelectedPax(item)}>
                <View style={s.cardHeader}>
                  <View style={s.avatar}>
                    <Text style={s.avatarText}>{item.name.charAt(0)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.passengerName}>{item.name}</Text>
                    <Text style={s.passengerPhone}>{item.phone}</Text>
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                    <Text style={[s.statusText, { color: cfg.fg }]}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}</Text>
                  </View>
                </View>

                <View style={s.cardMeta}>
                  <View style={s.metaItem}>
                    <MaterialCommunityIcons name="map-marker-path" size={12} color={A} />
                    <Text style={s.metaText}>{item.route}</Text>
                  </View>
                  <View style={s.metaItem}>
                    <MaterialCommunityIcons name="seat" size={12} color={COLORS.textMuted} />
                    <Text style={s.metaText}>Seat: {item.seatNo}</Text>
                  </View>
                </View>

                {item.status === 'confirmed' && (
                  <View style={s.cardActions}>
                    <Pressable 
                      style={s.callBtn} 
                      onPress={(e) => {
                        e.stopPropagation();
                        handleCall(item.phone);
                      }}
                    >
                      <MaterialCommunityIcons name="phone" size={14} color={COLORS.primary} />
                      <Text style={s.callText}>Call</Text>
                    </Pressable>
                    <Pressable 
                      style={s.boardBtn}
                      onPress={(e) => {
                        e.stopPropagation();
                        updateBookingStatus(item.id, 'used');
                      }}
                    >
                      <MaterialCommunityIcons name="check" size={14} color="#fff" />
                      <Text style={s.boardText}>Mark Boarded</Text>
                    </Pressable>
                  </View>
                )}
              </Pressable>
            </Animated.View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <MaterialCommunityIcons name="account-off" size={48} color={COLORS.border} />
            <Text style={s.emptyTitle}>No passengers</Text>
          </View>
        }
      />

      {/* Passenger Detail Modal */}
      <Modal visible={!!selectedPax} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Passenger Info</Text>
              <Pressable onPress={() => setSelectedPax(null)} style={s.modalCloseBtn}>
                <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
              </Pressable>
            </View>

            {selectedPax && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={s.detailGroup}>
                  <Text style={s.detailLabel}>Full Name</Text>
                  <Text style={s.detailVal}>{selectedPax.name}</Text>
                </View>

                <View style={s.detailGroup}>
                  <Text style={s.detailLabel}>Contact</Text>
                  <View style={s.contactRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={s.detailVal}>{selectedPax.phone}</Text>
                        <Text style={s.detailSub}>{selectedPax.email}</Text>
                    </View>
                    <Pressable style={s.circleCallBtn} onPress={() => handleCall(selectedPax.phone)}>
                        <MaterialCommunityIcons name="phone" size={20} color="#fff" />
                    </Pressable>
                  </View>
                </View>

                <View style={s.detailGrid}>
                  <View style={s.detailHalf}>
                    <Text style={s.detailLabel}>Seat Number</Text>
                    <Text style={s.detailVal}>{selectedPax.seatNo}</Text>
                  </View>
                  <View style={s.detailHalf}>
                    <Text style={s.detailLabel}>Reference</Text>
                    <Text style={s.detailVal}>{selectedPax.bookingRef}</Text>
                  </View>
                </View>

                <View style={s.detailGroup}>
                  <Text style={s.detailLabel}>Route & Time</Text>
                  <Text style={s.detailVal}>{selectedPax.route}</Text>
                  <Text style={s.detailSub}>Booked at: {selectedPax.paidAt}</Text>
                </View>

                <View style={s.modalStatusRow}>
                   <Text style={s.detailLabel}>Booking Status</Text>
                   <View style={[s.statusBadge, { backgroundColor: STATUS_CFG[selectedPax.status]?.bg || '#eee' }]}>
                        <Text style={[s.statusText, { color: STATUS_CFG[selectedPax.status]?.fg || '#333' }]}>{selectedPax.status.toUpperCase()}</Text>
                   </View>
                </View>

                {selectedPax.status === 'confirmed' && (
                  <Pressable 
                    style={s.bigBoardBtn}
                    onPress={() => {
                        updateBookingStatus(selectedPax.id, 'used');
                        setSelectedPax(null);
                    }}
                  >
                    <MaterialCommunityIcons name="check-circle" size={20} color="#fff" />
                    <Text style={s.bigBoardText}>Confirm Boarding</Text>
                  </Pressable>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.surface, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  subtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },

  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingVertical: 10 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  filterActive: { backgroundColor: A, borderColor: A },
  filterText: { fontSize: 11, fontWeight: FONT.semi, color: COLORS.textMuted },
  filterTextActive: { color: '#fff' },

  card: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 6 }, android: { elevation: 1 } }),
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: A + '14', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 14, fontWeight: FONT.bold, color: A },
  passengerName: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.text },
  passengerPhone: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 9, fontWeight: FONT.bold },

  cardMeta: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: COLORS.textSub },

  cardActions: { flexDirection: 'row', gap: 8, marginTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 },
  callBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: 8, backgroundColor: COLORS.brown50 },
  callText: { fontSize: 12, fontWeight: FONT.semi, color: COLORS.primary },
  boardBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: 8, backgroundColor: A },
  boardText: { fontSize: 12, fontWeight: FONT.semi, color: '#fff' },


  /* Modal */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: FONT.black, color: COLORS.text },
  modalCloseBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.brown100, justifyContent: 'center', alignItems: 'center' },
  
  detailGroup: { marginBottom: 20 },
  detailLabel: { fontSize: 11, fontWeight: FONT.bold, color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  detailVal: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  detailSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.brown50, padding: 12, borderRadius: 16 },
  circleCallBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  
  detailGrid: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  detailHalf: { flex: 1, backgroundColor: COLORS.brown50, padding: 12, borderRadius: 16 },
  
  modalStatusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.borderLight },
  
  bigBoardBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: A, borderRadius: 18, height: 56,
    ...Platform.select({ ios: { shadowColor: A, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 }, android: { elevation: 4 } }),
  },
  bigBoardText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.textSub, marginTop: 12 },
});
