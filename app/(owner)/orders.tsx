import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from 'expo-router';
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View, Modal, ScrollView } from 'react-native';
import Animated, { FadeInDown, FadeInUp, Layout } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS as P, SHADOW } from '@/constants/theme';

const A = P.primary; // Brown accent to match the app theme

const STATUS_FLOW: Record<string, string> = {
  pending: 'preparing', preparing: 'ready', ready: 'completed',
};

const STATUS_CFG: Record<string, { bg: string; fg: string; icon: string; action: string }> = {
  pending:   { bg: '#FEF3C7', fg: '#92400E', icon: 'clock-outline', action: 'Start Preparing' },
  preparing: { bg: '#DBEAFE', fg: '#1E40AF', icon: 'chef-hat',      action: 'Mark Ready' },
  ready:     { bg: '#DCFCE7', fg: '#166534', icon: 'check',          action: 'Complete Order' },
  completed: { bg: '#F3F4F6', fg: '#374151', icon: 'check-all',      action: '' },
  cancelled: { bg: '#FFF1F0', fg: '#F5222D', icon: 'close-circle',   action: '' },
};

type Filter = 'all' | 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export default function OwnerOrders() {
  const insets = useSafeAreaInsets();
  const { restaurantOrders, updateOrderStatus, refreshRestaurantOrders } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Refresh when tab is focused and poll every 30 seconds
  useFocusEffect(
    useCallback(() => {
      refreshRestaurantOrders();
      pollRef.current = setInterval(refreshRestaurantOrders, 30000);
      return () => {
        if (pollRef.current) clearInterval(pollRef.current);
      };
    }, [refreshRestaurantOrders])
  );

  const filtered = useMemo(() => {
    return filter === 'all' ? restaurantOrders : restaurantOrders.filter(o => o.status === filter);
  }, [restaurantOrders, filter]);

  const activeCount = restaurantOrders.filter(o => o.status !== 'completed').length;

  const getTimeLabel = (date: any) => {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={s.title}>Incoming Orders</Text>
          <Text style={s.subtitle}>{activeCount} active orders</Text>
        </View>
        <View style={s.liveBadge}>
          <View style={s.liveDot} />
          <Text style={s.liveText}>LIVE</Text>
        </View>
      </View>

      {/* Filter */}
      <View style={s.filterRow}>
        {(['all', 'pending', 'preparing', 'ready', 'completed', 'cancelled'] as Filter[]).map(f => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[s.filterChip, filter === f && s.filterActive]}>
            <Text style={[s.filterText, filter === f && s.filterTextActive]}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
            {f !== 'all' && f !== 'completed' && (
              <View style={[s.filterCount, filter === f && { backgroundColor: '#fff' }]}>
                <Text style={[s.filterCountText, filter === f && { color: A }]}>
                  {restaurantOrders.filter(o => o.status === f).length}
                </Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={o => o.id || (o as any)._id}
        contentContainerStyle={{ padding: 14, paddingBottom: 100 }}
        renderItem={({ item, index }) => {
          const cfg = STATUS_CFG[item.status] || STATUS_CFG.pending;
          const customerName = item.customerName || (item.customer?.name) || 'Customer';
          
          return (
            <Animated.View entering={FadeInDown.delay(index * 60)} layout={Layout.springify()} style={s.card}>
              <Pressable onPress={() => setSelectedOrder(item)}>
                {/* Header */}
                <View style={s.cardHeader}>
                  <View style={s.customerAvatar}>
                    <Text style={s.avatarText}>{customerName.charAt(0)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.customerName}>{customerName}</Text>
                    <Text style={s.orderTime}>{getTimeLabel(item.createdAt)}</Text>
                    {(item.customerPhone || item.customer?.phone || item.customer?.email) ? (
                      <Text style={s.customerPhone}>{item.customerPhone || item.customer?.phone || item.customer?.email}</Text>
                    ) : null}
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                    <MaterialCommunityIcons name={cfg.icon as any} size={10} color={cfg.fg} />
                    <Text style={[s.statusText, { color: cfg.fg }]}>{(item.status || 'pending').charAt(0).toUpperCase() + (item.status || 'pending').slice(1)}</Text>
                  </View>
                </View>

                {/* Items Summary */}
                <View style={s.itemsList}>
                  {item.items.slice(0, 2).map((itm: any, j: number) => (
                    <View key={j} style={s.itemRow}>
                      <Text style={s.itemQty}>{itm.qty}×</Text>
                      <Text style={s.itemName} numberOfLines={1}>{itm.name}</Text>
                    </View>
                  ))}
                  {item.items.length > 2 && (
                    <Text style={s.moreText}>+{item.items.length - 2} more items</Text>
                  )}
                </View>

                {/* Footer */}
                <View style={s.cardFooter}>
                  <Text style={s.totalText}>₦{item.total.toLocaleString()}</Text>
                  {cfg.action ? (
                    <View style={s.actionRow}>
                      <Pressable 
                        style={[s.actionBtn, { backgroundColor: '#EF4444' }]} 
                        onPress={(e) => {
                          e.stopPropagation();
                          updateOrderStatus(item.id || item._id, 'cancelled');
                        }}
                      >
                        <MaterialCommunityIcons name="close" size={12} color="#fff" />
                      </Pressable>
                      <Pressable 
                        style={s.actionBtn} 
                        onPress={(e) => {
                          e.stopPropagation();
                          const nextStatus = STATUS_FLOW[item.status || 'pending'];
                          if (nextStatus) updateOrderStatus(item.id || item._id, nextStatus);
                        }}
                      >
                        <Text style={s.actionText}>{cfg.action}</Text>
                        <MaterialCommunityIcons name="arrow-right" size={14} color="#fff" />
                      </Pressable>
                    </View>
                  ) : (
                    <View style={s.doneLabel}>
                      <MaterialCommunityIcons name={cfg.icon as any} size={14} color={cfg.fg} />
                      <Text style={[s.doneText, { color: cfg.fg }]}>{item.status === 'cancelled' ? 'Cancelled' : 'Completed'}</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            </Animated.View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <MaterialCommunityIcons name="clipboard-check" size={48} color={P.border} />
            <Text style={s.emptyTitle}>No orders</Text>
          </View>
        }
      />

      {/* Order Details Modal */}
      <Modal visible={!!selectedOrder} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <Animated.View entering={FadeInUp} style={s.modalSheet}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Order Details</Text>
              <Pressable onPress={() => setSelectedOrder(null)} style={s.closeBtn}>
                <MaterialCommunityIcons name="close" size={24} color={P.text} />
              </Pressable>
            </View>

            {selectedOrder && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={s.detailSection}>
                  <Text style={s.detailLabel}>Customer</Text>
                  <Text style={s.detailValue}>{selectedOrder.customerName || selectedOrder.customer?.name}</Text>
                  <Text style={s.detailSub}>{selectedOrder.customerPhone || selectedOrder.customer?.email}</Text>
                </View>

                <View style={s.detailSection}>
                  <Text style={s.detailLabel}>Order Items</Text>
                  {selectedOrder.items.map((itm: any, i: number) => (
                    <View key={i} style={s.detailItem}>
                      <Text style={s.detailItemQty}>{itm.qty}x</Text>
                      <Text style={s.detailItemName}>{itm.name}</Text>
                      <Text style={s.detailItemPrice}>₦{(itm.price * itm.qty).toLocaleString()}</Text>
                    </View>
                  ))}
                </View>

                {selectedOrder.note && (
                  <View style={[s.detailSection, s.noteBox]}>
                    <Text style={s.detailLabel}>Customer Note</Text>
                    <Text style={s.noteText}>{selectedOrder.note}</Text>
                  </View>
                )}

                <View style={s.modalFooter}>
                  <View style={s.modalTotalRow}>
                    <Text style={s.modalTotalLabel}>Total Amount</Text>
                    <Text style={s.modalTotalVal}>₦{selectedOrder.total.toLocaleString()}</Text>
                  </View>
                  
                  {STATUS_CFG[selectedOrder.status]?.action && (
                    <Pressable 
                      style={s.modalActionBtn}
                      onPress={() => {
                        updateOrderStatus(selectedOrder.id || selectedOrder._id, STATUS_FLOW[selectedOrder.status]);
                        setSelectedOrder(null);
                      }}
                    >
                      <Text style={s.modalActionText}>{STATUS_CFG[selectedOrder.status].action}</Text>
                    </Pressable>
                  )}
                </View>
              </ScrollView>
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: P.surface, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: P.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: P.text },
  subtitle: { fontSize: 11, color: P.textMuted, marginTop: 2 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FEE2E2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: P.red },
  liveText: { fontSize: 10, fontWeight: '800', color: P.red },

  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingVertical: 10 },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, backgroundColor: P.surface, borderWidth: 1, borderColor: P.border },
  filterActive: { backgroundColor: A, borderColor: A },
  filterText: { fontSize: 11, fontWeight: '600', color: P.textMuted },
  filterTextActive: { color: '#fff' },
  filterCount: { minWidth: 16, height: 16, borderRadius: 8, backgroundColor: '#F1F3F5', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  filterCountText: { fontSize: 9, fontWeight: '700', color: P.textSub },

  card: { backgroundColor: P.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: P.border, ...SHADOW.sm },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  customerAvatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: A + '14', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700', color: A },
  customerName: { fontSize: 13, fontWeight: '700', color: P.text },
  orderTime: { fontSize: 10, color: P.textMuted, marginTop: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 9, fontWeight: '700' },

  itemsList: { gap: 4, marginBottom: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  itemQty: { fontSize: 12, fontWeight: '700', color: A, width: 22 },
  itemName: { flex: 1, fontSize: 12, color: P.textSub },
  moreText: { fontSize: 10, color: P.textMuted, fontStyle: 'italic' },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: P.border, paddingTop: 10 },
  totalText: { fontSize: 16, fontWeight: '800', color: P.text },
  actionRow: { flexDirection: 'row', gap: 6 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: A, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  doneLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  doneText: { fontSize: 11, fontWeight: '600', color: P.green },
  customerPhone: { fontSize: 9, color: P.textMuted, marginTop: 1 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: P.text },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F3F5', justifyContent: 'center', alignItems: 'center' },
  
  detailSection: { marginBottom: 20 },
  detailLabel: { fontSize: 12, fontWeight: '700', color: P.textMuted, textTransform: 'uppercase', marginBottom: 6 },
  detailValue: { fontSize: 16, fontWeight: '700', color: P.text },
  detailSub: { fontSize: 13, color: P.textMuted },
  
  detailItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  detailItemQty: { fontSize: 14, fontWeight: '700', color: A, width: 30 },
  detailItemName: { flex: 1, fontSize: 14, color: P.textSub },
  detailItemPrice: { fontSize: 14, fontWeight: '700', color: P.text },
  
  noteBox: { backgroundColor: '#FFFBEB', padding: 12, borderRadius: 12 },
  noteText: { fontSize: 13, color: '#92400E', fontStyle: 'italic' },
  
  modalFooter: { borderTopWidth: 1, borderTopColor: P.border, paddingTop: 20, marginTop: 10 },
  modalTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTotalLabel: { fontSize: 16, color: P.textSub },
  modalTotalVal: { fontSize: 24, fontWeight: '900', color: P.text },
  modalActionBtn: { backgroundColor: A, paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  modalActionText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: P.textSub, marginTop: 12 },
});
