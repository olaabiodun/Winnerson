import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useMemo } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View, Linking, Alert, Modal, ScrollView } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';

import { COLORS as P, FONT } from '../../constants/theme';
const A = P.primary;



const STATUS_CFG: Record<string, { bg: string; fg: string; icon: string }> = {
  active:    { bg: P.brown100, fg: P.primary, icon: 'ticket-confirmation' },
  used:      { bg: P.brown50, fg: P.textMuted, icon: 'check-circle' },
  cancelled: { bg: '#FEE2E2', fg: '#991B1B', icon: 'close-circle' },
};

type Filter = 'all' | 'active' | 'used' | 'cancelled';

export default function TicketsScreen() {
  const insets = useSafeAreaInsets();
  const { myTickets } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);

  const filtered = useMemo(() => {
    const list = myTickets.map(t => ({
      id: t.id || (t as any)._id,
      from: t.route?.from || 'Unknown',
      to: t.route?.to || 'Unknown',
      driver: t.route?.driverName || 'Driver',
      departureTime: t.route?.departureTime || '00:00',
      date: t.route?.date || (t.purchasedAt ? new Date(t.purchasedAt).toLocaleDateString() : 'Today'),
      seatNo: t.seatNo || t.seatNumber || 0,
      price: t.route?.price || 0,
      busType: t.route?.busType || 'Standard',
      status: t.status || 'active',
      bookingRef: (t as any).bookingRef || `WP-${t.id?.slice(-4).toUpperCase() || '0000'}`,
    }));
    return filter === 'all' ? list : list.filter(t => t.status === filter);
  }, [myTickets, filter]);

  const handleCall = (phone?: string) => {
    if (!phone) return Alert.alert('Error', 'No driver contact available');
    Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Text style={s.title}>My Tickets</Text>
        <Text style={s.subtitle}>{myTickets.filter(t => t.status === 'active').length} upcoming trips</Text>
      </View>

      <View style={s.filterRow}>
        {(['all', 'active', 'used', 'cancelled'] as Filter[]).map(f => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[s.filterChip, filter === f && s.filterActive]}>
            <Text style={[s.filterText, filter === f && s.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={t => t.id}
        contentContainerStyle={{ padding: 14, paddingBottom: 100 }}
        renderItem={({ item, index }) => {
          const cfg = STATUS_CFG[item.status];
          return (
            <Animated.View entering={FadeInDown.delay(index * 70)} style={[s.ticket, item.status === 'cancelled' && { opacity: 0.5 }]}>
              <Pressable onPress={() => setSelectedTicket(item)}>
                {/* Ticket top - route */}
                <View style={s.ticketTop}>
                  <View style={s.routeSection}>
                    <View>
                      <Text style={s.cityName}>{item.from}</Text>
                      <Text style={s.timeText}>{item.departureTime}</Text>
                    </View>
                    <View style={s.routeArrow}>
                      <View style={s.arrowLine} />
                      <MaterialCommunityIcons name="bus" size={14} color={A} />
                      <View style={s.arrowLine} />
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={s.cityName}>{item.to}</Text>
                      <Text style={s.timeText}>{item.date}</Text>
                    </View>
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                    <MaterialCommunityIcons name={cfg.icon as any} size={10} color={cfg.fg} />
                    <Text style={[s.statusText, { color: cfg.fg }]}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}</Text>
                  </View>
                </View>

                {/* Ticket tear line */}
                <View style={s.tearLine}>
                  <View style={[s.tearCircle, s.tearLeft]} />
                  <View style={s.tearDashes} />
                  <View style={[s.tearCircle, s.tearRight]} />
                </View>

                {/* Ticket bottom - details */}
                <View style={s.ticketBottom}>
                  <View style={s.detailRow}>
                    <View style={s.detailItem}>
                      <Text style={s.detailLabel}>Booking Ref</Text>
                      <Text style={s.detailValue}>{item.bookingRef}</Text>
                    </View>
                    <View style={s.detailItem}>
                      <Text style={s.detailLabel}>Seat</Text>
                      <Text style={s.detailValue}>#{item.seatNo}</Text>
                    </View>
                    <View style={s.detailItem}>
                      <Text style={s.detailLabel}>Bus</Text>
                      <Text style={s.detailValue}>{item.busType}</Text>
                    </View>
                  </View>
                    <View style={s.ticketFooter}>
                      <View style={s.driverRow}>
                        <MaterialCommunityIcons name="account" size={12} color={P.textMuted} />
                        <Text style={s.driverText}>{item.driver}</Text>
                      </View>
                    <Text style={s.priceText}>₦{item.price.toLocaleString()}</Text>
                  </View>
                </View>
              </Pressable>
            </Animated.View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <MaterialCommunityIcons name="ticket-outline" size={48} color={P.border} />
            <Text style={s.emptyTitle}>No tickets</Text>
            <Text style={s.emptySub}>Book a bus to see your tickets here</Text>
          </View>
        }
      />

      {/* Ticket Detail Modal */}
      <Modal visible={!!selectedTicket} transparent animationType="fade">
        <Pressable style={s.modalOverlay} onPress={() => setSelectedTicket(null)} />
        <Animated.View entering={FadeInUp} style={[s.modalSheet, { paddingBottom: insets.bottom + 20 }]}>
          <View style={s.modalHandle} />
          {selectedTicket && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={s.modalHeader}>
                <View>
                  <Text style={s.modalTitle}>Trip Details</Text>
                  <Text style={s.modalSub}>Ref: {selectedTicket.bookingRef}</Text>
                </View>
                <Pressable style={s.modalClose} onPress={() => setSelectedTicket(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={P.text} />
                </Pressable>
              </View>

              <View style={s.modalCard}>
                <View style={s.modalRouteRow}>
                    <View>
                        <Text style={s.modalTime}>{selectedTicket.departureTime}</Text>
                        <Text style={s.modalCity}>{selectedTicket.from}</Text>
                    </View>
                    <View style={s.modalVisual}>
                        <View style={s.modalDot} />
                        <View style={s.modalLine} />
                        <MaterialCommunityIcons name="bus" size={16} color={A} />
                        <View style={s.modalLine} />
                        <View style={s.modalDot} />
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={s.modalTime}>{selectedTicket.date}</Text>
                        <Text style={s.modalCity}>{selectedTicket.to}</Text>
                    </View>
                </View>

                <View style={s.modalDivider} />

                <View style={s.modalGrid}>
                    <View style={s.modalGridItem}>
                        <Text style={s.modalLabel}>SEAT NUMBER</Text>
                        <Text style={s.modalVal}>#{selectedTicket.seatNo}</Text>
                    </View>
                    <View style={s.modalGridItem}>
                        <Text style={s.modalLabel}>VEHICLE</Text>
                        <Text style={s.modalVal}>{selectedTicket.busType}</Text>
                    </View>
                </View>
              </View>

              <View style={s.driverSection}>
                <Text style={s.sectionLabel}>Driver Information</Text>
                <View style={s.driverBox}>
                    <View style={s.driverAvatar}>
                        <MaterialCommunityIcons name="account" size={24} color={A} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={s.driverName}>{selectedTicket.driver}</Text>
                        <Text style={s.driverSub}>Professional Driver</Text>
                    </View>
                    <Pressable style={s.callBtn} onPress={() => handleCall(selectedTicket.driverPhone)}>
                        <MaterialCommunityIcons name="phone" size={20} color="#fff" />
                    </Pressable>
                </View>
              </View>

              <View style={s.modalFooter}>
                 <View>
                    <Text style={s.modalFooterLabel}>Total Paid</Text>
                    <Text style={s.modalFooterPrice}>₦{selectedTicket.price.toLocaleString()}</Text>
                 </View>
                 <View style={[s.statusTag, { backgroundColor: STATUS_CFG[selectedTicket.status]?.bg }]}>
                    <Text style={[s.statusTagText, { color: STATUS_CFG[selectedTicket.status]?.fg }]}>
                        {selectedTicket.status.toUpperCase()}
                    </Text>
                 </View>
              </View>
            </ScrollView>
          )}
        </Animated.View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: P.background },
  header: { backgroundColor: P.surface, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: P.border },
  title: { fontSize: 18, fontWeight: '700', color: P.text },
  subtitle: { fontSize: 11, color: P.textMuted, marginTop: 2 },

  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingVertical: 10 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, backgroundColor: P.surface, borderWidth: 1, borderColor: P.border },
  filterActive: { backgroundColor: A, borderColor: A },
  filterText: { fontSize: 11, fontWeight: '600', color: P.textMuted },
  filterTextActive: { color: '#fff' },

  ticket: { backgroundColor: P.surface, borderRadius: 14, marginBottom: 12, borderWidth: 1, borderColor: P.border, overflow: 'hidden',
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 2 } }),
  },
  ticketTop: { padding: 14 },
  routeSection: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  cityName: { fontSize: 15, fontWeight: '700', color: P.text },
  timeText: { fontSize: 11, color: P.textMuted, marginTop: 2 },
  routeArrow: { flexDirection: 'row', alignItems: 'center', flex: 1, marginHorizontal: 10, marginTop: 4 },
  arrowLine: { flex: 1, height: 2, backgroundColor: P.border, borderRadius: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, alignSelf: 'flex-start' },
  statusText: { fontSize: 9, fontWeight: '700' },

  tearLine: { flexDirection: 'row', alignItems: 'center', marginVertical: 0 },
  tearCircle: { width: 14, height: 14, borderRadius: 7, backgroundColor: P.background },
  tearLeft: { marginLeft: -7 },
  tearRight: { marginRight: -7 },
  tearDashes: { flex: 1, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: P.border },

  ticketBottom: { padding: 14 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  detailItem: {},
  detailLabel: { fontSize: 9, fontWeight: '600', color: P.textMuted, textTransform: 'uppercase' },
  detailValue: { fontSize: 13, fontWeight: '700', color: P.text, marginTop: 2 },

  ticketFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: P.border, paddingTop: 10 },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  driverText: { fontSize: 12, color: P.textSub },
  callBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: P.brown50, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, borderWidth: 1, borderColor: P.border },
  callText: { fontSize: 10, fontWeight: '700', color: A },
  priceText: { fontSize: 16, fontWeight: '800', color: A },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: P.textSub, marginTop: 12 },
  emptySub: { fontSize: 13, color: P.textMuted, marginTop: 4 },

  /* Modal */
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: P.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '85%' },
  modalHandle: { width: 40, height: 4, backgroundColor: P.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: '800', color: P.text },
  modalSub: { fontSize: 13, color: P.textMuted, marginTop: 4 },
  modalClose: { width: 40, height: 40, borderRadius: 20, backgroundColor: P.brown50, justifyContent: 'center', alignItems: 'center' },
  modalCard: { backgroundColor: P.brown50, borderRadius: 24, padding: 20, marginBottom: 24 },
  modalRouteRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalVisual: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: 12 },
  modalDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: P.border },
  modalLine: { flex: 1, height: 1, backgroundColor: P.border, borderStyle: 'dashed' },
  modalTime: { fontSize: 18, fontWeight: '800', color: P.text },
  modalCity: { fontSize: 13, color: P.textSub, marginTop: 2 },
  modalDivider: { height: 1, backgroundColor: P.border, marginVertical: 16, borderStyle: 'dashed' },
  modalGrid: { flexDirection: 'row', gap: 16 },
  modalGridItem: { flex: 1 },
  modalLabel: { fontSize: 9, fontWeight: '700', color: P.textMuted, letterSpacing: 0.5 },
  modalVal: { fontSize: 15, fontWeight: '700', color: P.text, marginTop: 2 },
  driverSection: { marginBottom: 24 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: P.text, marginBottom: 12 },
  driverBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: P.surface, borderWidth: 1, borderColor: P.border, padding: 12, borderRadius: 16 },
  driverAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: P.brown50, justifyContent: 'center', alignItems: 'center' },
  driverName: { fontSize: 15, fontWeight: '700', color: P.text },
  driverSub: { fontSize: 12, color: P.textMuted, marginTop: 1 },
  callBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: A, justifyContent: 'center', alignItems: 'center' },
  modalFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: P.border, paddingTop: 20 },
  modalFooterLabel: { fontSize: 12, color: P.textMuted },
  modalFooterPrice: { fontSize: 24, fontWeight: '800', color: P.text },
  statusTag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusTagText: { fontSize: 11, fontWeight: '700' },
});
