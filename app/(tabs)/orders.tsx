import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useCallback } from 'react';
import {
  FlatList, Platform, Pressable, StyleSheet, Text, View, ActivityIndicator
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';

import { COLORS, FONT } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';

const STATUS_CFG: Record<string, { bg: string; fg: string; icon: string; label: string }> = {
  pending:      { bg: '#FFF7E6', fg: '#D46B08', icon: 'clock-outline',  label: 'Pending' },
  preparing:    { bg: '#E6F7FF', fg: '#1890FF', icon: 'chef-hat',        label: 'Preparing' },
  ready:        { bg: '#F9F0FF', fg: '#722ED1', icon: 'check',           label: 'Ready' },
  'on-the-way': { bg: '#F9F0FF', fg: '#722ED1', icon: 'moped',           label: 'On The Way' },
  delivered:    { bg: '#F6FFED', fg: '#52C41A', icon: 'check-circle',    label: 'Delivered' },
  completed:    { bg: '#F6FFED', fg: '#52C41A', icon: 'check-all',       label: 'Completed' },
  cancelled:    { bg: '#FFF1F0', fg: '#F5222D', icon: 'close-circle',    label: 'Cancelled' },
};

type Filter = 'all' | 'active' | 'completed';

export default function OrdersScreen() {
  const { orders: contextOrders, refreshCustomerOrders } = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Refresh orders every time the tab comes into focus
  useFocusEffect(
    useCallback(() => {
      refreshCustomerOrders();
    }, [refreshCustomerOrders])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshCustomerOrders();
    setRefreshing(false);
  };

  const orders = contextOrders.map(o => ({
    ...o,
    restaurantName: o.restaurant?.name || o.restaurant || 'Winnerson Restaurant',
    date: new Date(o.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    itemsText: Array.isArray(o.items) ? o.items.map((i: any) => `${i.qty}× ${i.name}`).join(', ') : '',
  }));

  const isActive = (status: string) =>
    !['delivered', 'completed', 'cancelled'].includes(status);

  const filtered = orders.filter(o => {
    if (filter === 'active')    return isActive(o.status);
    if (filter === 'completed') return !isActive(o.status);
    return true;
  });

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Text style={s.title}>My Orders</Text>
        <Text style={s.count}>{orders.length} orders</Text>
      </View>

      {/* Filter chips */}
      <View style={s.filters}>
        {(['all', 'active', 'completed'] as Filter[]).map(f => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[s.chip, filter === f && s.chipActive]}>
            <Text style={[s.chipText, filter === f && s.chipTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={o => o.id || (o as any)._id}
        contentContainerStyle={{ padding: 14, paddingBottom: 100 }}
        refreshing={refreshing}
        onRefresh={onRefresh}
        renderItem={({ item, index }) => {
          const cfg = STATUS_CFG[item.status] ?? STATUS_CFG.pending;
          const orderId = (item as any)._id || item.id;
          return (
            <Animated.View entering={FadeInDown.delay(index * 80)} style={s.card}>
              <Pressable
                onPress={() => {
                  if (orderId && orderId !== 'undefined') {
                    router.push(`/order/${orderId}`);
                  }
                }}
              >
                {/* Top: restaurant + status */}
                <View style={s.cardTop}>
                  <View style={s.restIcon}>
                    <MaterialCommunityIcons name="store" size={18} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.restName}>{item.restaurantName}</Text>
                    <Text style={s.dateText}>{item.date}</Text>
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                    <MaterialCommunityIcons name={cfg.icon as any} size={10} color={cfg.fg} />
                    <Text style={[s.statusText, { color: cfg.fg }]}>{cfg.label}</Text>
                  </View>
                </View>

                {/* Items */}
                <Text style={s.itemsText} numberOfLines={1}>{item.itemsText}</Text>

                {/* Bottom: total + action */}
                <View style={s.cardBottom}>
                  <Text style={s.totalText}>₦{(item.total || 0).toLocaleString()}</Text>
                  {isActive(item.status) ? (
                    <View style={s.etaRow}>
                      <MaterialCommunityIcons name="clock-fast" size={12} color={COLORS.green} />
                      <Text style={s.etaText}>In progress</Text>
                    </View>
                  ) : (
                    <View style={s.doneRow}>
                      <MaterialCommunityIcons name="check-circle" size={12} color={cfg.fg} />
                      <Text style={[s.doneText, { color: cfg.fg }]}>{cfg.label}</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            </Animated.View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <MaterialCommunityIcons name="receipt" size={48} color={COLORS.border} />
            <Text style={s.emptyTitle}>No orders yet</Text>
            <Text style={s.emptySub}>Your order history will appear here</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.surface, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  count: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500' },

  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingVertical: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  chipTextActive: { color: '#fff' },

  card: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6 }, android: { elevation: 1 } }),
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  restIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F4F5F7', justifyContent: 'center', alignItems: 'center' },
  restName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  dateText: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: '700' },

  itemsText: { fontSize: 12, color: COLORS.textSub, marginBottom: 10, lineHeight: 18 },

  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 },
  totalText: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  etaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  etaText: { fontSize: 11, fontWeight: '600', color: COLORS.green },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  doneText: { fontSize: 11, fontWeight: '600' },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textSub, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
});
