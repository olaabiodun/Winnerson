import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';

import { COLORS, FONT } from '../../constants/theme';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || id === 'undefined') {
      setLoading(false);
      return;
    }
    const fetchOrder = async () => {
      try {
        const data = await api.get(`/orders/${id}`);
        if (data) {
          setOrder({
            ...data,
            date: new Date(data.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }),
            time: new Date(data.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
          });
        }
      } catch (err) {
        console.error('Fetch order detail error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();

    // Poll every 15 seconds for status updates while order is active
    const TERMINAL = ['delivered', 'completed', 'cancelled'];
    const interval = setInterval(async () => {
      try {
        const data = await api.get(`/orders/${id}`);
        if (data) {
          setOrder(prev => ({
            ...data,
            date: prev?.date,
            time: prev?.time,
          }));
          if (TERMINAL.includes(data.status)) clearInterval(interval);
        }
      } catch (_) {}
    }, 15000);

    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={s.center}>
        <Text>Order not found</Text>
        <Pressable onPress={() => router.back()} style={s.backLink}>
            <Text style={{ color: COLORS.brown500 }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const statusColors: any = {
    pending:      '#D46B08',
    preparing:    '#1890FF',
    ready:        '#722ED1',
    'on-the-way': '#722ED1',
    delivered:    '#52C41A',
    completed:    '#52C41A',
    cancelled:    '#F5222D',
  };

  const statusIcons: any = {
    pending:      'clock-outline',
    preparing:    'chef-hat',
    ready:        'check',
    'on-the-way': 'moped',
    delivered:    'check-circle',
    completed:    'check-all',
    cancelled:    'close-circle',
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Order Details</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        {/* Status Section */}
        <Animated.View entering={FadeInDown.delay(100)} style={s.statusCard}>
          <View style={[s.statusIcon, { backgroundColor: (statusColors[order.status] || '#888') + '20' }]}>
            <MaterialCommunityIcons 
                name={statusIcons[order.status] || 'clock-outline'} 
                size={32} 
                color={statusColors[order.status] || '#888'} 
            />
          </View>
          <Text style={[s.statusLabel, { color: statusColors[order.status] || '#888' }]}>
            {order.status.replace(/-/g, ' ').toUpperCase()}
          </Text>
          <Text style={s.orderIdText}>Order #{order._id.slice(-8).toUpperCase()}</Text>
          <Text style={s.dateText}>{order.date} at {order.time}</Text>
        </Animated.View>

        {/* Restaurant Section */}
        <Animated.View entering={FadeInDown.delay(200)} style={s.section}>
          <Text style={s.sectionTitle}>Restaurant</Text>
          <View style={s.resCard}>
            <View style={s.resIcon}>
                <MaterialCommunityIcons name="store" size={24} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={s.resName}>{order.restaurant?.name || 'Winnerson Restaurant'}</Text>
                <Text style={s.resSub}>Contact for support: +234 800 123 4567</Text>
            </View>
          </View>
        </Animated.View>

        {/* Items Section */}
        <Animated.View entering={FadeInDown.delay(300)} style={s.section}>
          <Text style={s.sectionTitle}>Order Summary</Text>
          <View style={s.itemsCard}>
            {order.items.map((item: any, idx: number) => (
                <View key={idx} style={s.itemRow}>
                    <View style={s.itemQty}>
                        <Text style={s.itemQtyText}>{item.qty}x</Text>
                    </View>
                    <Text style={s.itemName}>{item.name}</Text>
                    <Text style={s.itemPrice}>₦{(item.price * item.qty).toLocaleString()}</Text>
                </View>
            ))}
            
            <View style={s.divider} />
            
            <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Subtotal</Text>
                <Text style={s.summaryVal}>₦{order.total.toLocaleString()}</Text>
            </View>
            <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Delivery Fee</Text>
                <Text style={[s.summaryVal, { color: COLORS.brown600 }]}>FREE</Text>
            </View>
            <View style={[s.summaryRow, { marginTop: 10 }]}>
                <Text style={s.totalLabel}>Total Paid</Text>
                <Text style={s.totalVal}>₦{order.total.toLocaleString()}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Help Section */}
        <Animated.View entering={FadeInUp.delay(500)} style={s.helpCard}>
            <MaterialCommunityIcons name="help-circle-outline" size={20} color={COLORS.textMuted} />
            <Text style={s.helpText}>Need help with this order?</Text>
            <Pressable style={s.supportBtn}>
                <Text style={s.supportBtnText}>Support</Text>
            </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backLink: { marginTop: 10 },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: COLORS.surface,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },

  scrollContent: { padding: 16, paddingBottom: 60 },

  statusCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusIcon: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  statusLabel: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text, letterSpacing: -0.5 },
  orderIdText: { fontSize: 13, color: COLORS.textMuted, marginTop: 4, fontWeight: FONT.semi },
  dateText: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 12, marginLeft: 4 },
  
  resCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  resName: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  resSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },

  itemsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  itemQty: { width: 28, height: 28, borderRadius: 6, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  itemQtyText: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.text },
  itemName: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: FONT.medium },
  itemPrice: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text },

  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },

  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryLabel: { fontSize: 14, color: COLORS.textMuted },
  summaryVal: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text },

  totalLabel: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  totalVal: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.primary },

  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  helpText: { flex: 1, fontSize: 13, color: COLORS.textSecond, fontWeight: FONT.medium },
  supportBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.background },
  supportBtnText: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.text },
});
