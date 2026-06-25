import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Alert,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function RestaurantOrdersScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { restaurantOrders, markOrderComplete } = useApp();

  const handleComplete = (id: string) => {
    Alert.alert('Complete Order', 'Mark this order as ready for pickup?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes, Complete', onPress: () => markOrderComplete(id) }
    ]);
  };

  const handleCall = (phone?: string) => {
    if (!phone) return Alert.alert('Error', 'No phone number provided');
    Linking.openURL(`tel:${phone}`);
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Customer Orders</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={restaurantOrders}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 100)} style={s.orderCard}>
            <View style={s.orderHeader}>
              <View>
                <Text style={s.orderId}>Order #{(item.id || item._id || '').slice(-4).toUpperCase()}</Text>
                <Text style={s.customerName}>{item.customerName}</Text>
                {item.customerPhone && (
                  <Pressable onPress={() => handleCall(item.customerPhone)} style={s.phoneRow}>
                    <MaterialCommunityIcons name="phone" size={12} color={COLORS.primary} />
                    <Text style={s.phoneText}>{item.customerPhone}</Text>
                  </Pressable>
                )}
              </View>
              <View style={[s.statusBadge, { backgroundColor: item.status === 'completed' ? COLORS.brown100 : COLORS.brown50 }]}>
                <Text style={[s.statusText, { color: item.status === 'completed' ? COLORS.primary : COLORS.textMuted }]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={s.divider} />

            <View style={s.itemsList}>
              {item.items.map((ii, idx) => (
                <View key={idx} style={s.itemRow}>
                  <Text style={s.itemQty}>{ii.qty}x</Text>
                  <Text style={s.itemName}>{ii.name}</Text>
                  <Text style={s.itemPrice}>₦{(ii.price * ii.qty).toLocaleString()}</Text>
                </View>
              ))}
            </View>

            <View style={s.divider} />

            <View style={s.orderFooter}>
              <View>
                <Text style={s.totalLabel}>Total Revenue</Text>
                <Text style={s.totalVal}>₦{item.total.toLocaleString()}</Text>
              </View>
              {item.status !== 'completed' && (
                <Pressable style={s.completeBtn} onPress={() => handleComplete(item.id)}>
                  <Text style={s.completeBtnText}>Ready</Text>
                </Pressable>
              )}
            </View>
          </Animated.View>
        )}
        ListEmptyComponent={
          <View style={s.emptyBox}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={60} color={COLORS.border} />
            <Text style={s.emptyTitle}>No orders yet</Text>
            <Text style={s.emptySub}>Incoming orders will appear here</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    ...SHADOW.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderId: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.primary, marginBottom: 4 },
  customerName: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: FONT.bold },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  phoneText: { fontSize: 12, color: COLORS.primary, fontWeight: FONT.medium, textDecorationLine: 'underline' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 15 },
  itemsList: { gap: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center' },
  itemQty: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.primary, width: 30 },
  itemName: { flex: 1, fontSize: 14, color: COLORS.textSecond },
  itemPrice: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 12, color: COLORS.textMuted },
  totalVal: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  completeBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  completeBtnText: { color: '#fff', fontSize: 14, fontWeight: FONT.bold },
  emptyBox: { alignItems: 'center', marginTop: 100 },
  emptyTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },
});
