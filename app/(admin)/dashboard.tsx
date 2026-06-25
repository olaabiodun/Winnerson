import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  ActivityIndicator,
  FlatList,
  Dimensions,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';

const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { logout } = useApp();
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'restaurants'>('stats');
  const [users, setUsers] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [s, o, u, r] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/orders'),
        api.get('/admin/users'),
        api.get('/admin/restaurants'),
      ]);
      setStats(s);
      setRecentOrders(o.slice(0, 5));
      setUsers(u);
      setRestaurants(r);
    } catch (error) {
      console.error('Admin fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const renderStatCard = (title: string, value: string | number, icon: string, color: string) => (
    <View style={s.statCard}>
      <View style={[s.statIcon, { backgroundColor: color + '15' }]}>
        <MaterialCommunityIcons name={icon as any} size={24} color={color} />
      </View>
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{title}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={s.loadingText}>Loading System Data...</Text>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <View>
          <Text style={s.headerSubtitle}>Winnerson Network</Text>
          <Text style={s.headerTitle}>System Admin</Text>
        </View>
        <Pressable onPress={fetchData} style={s.refreshBtn}>
          <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        {/* Stats Grid */}
        <View style={s.statsGrid}>
          {renderStatCard('Total Revenue', `₦${(stats?.revenue || 0).toLocaleString()}`, 'cash-multiple', COLORS.green)}
          {renderStatCard('Monthly', `₦${(stats?.recentRevenue || 0).toLocaleString()}`, 'trending-up', COLORS.amber)}
          {renderStatCard('Active Users', stats?.users || 0, 'account-group', '#2563EB')}
          {renderStatCard('Restaurants', stats?.restaurants || 0, 'store', '#7C3AED')}
        </View>

        {/* Tab Switcher */}
        <View style={s.tabContainer}>
          {(['stats', 'users', 'restaurants'] as const).map((tab) => (
            <Pressable 
              key={tab} 
              onPress={() => setActiveTab(tab)}
              style={[s.tab, activeTab === tab && s.tabActive]}
            >
              <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === 'stats' && (
          <Animated.View entering={FadeInUp} key="stats-view">
            <Text style={s.sectionTitle}>Recent Orders</Text>
            {recentOrders.map((order, idx) => (
              <View key={order._id} style={s.itemCard}>
                <View style={s.itemIcon}>
                  <MaterialCommunityIcons name="receipt" size={20} color={COLORS.primary} />
                </View>
                <View style={s.itemInfo}>
                  <Text style={s.itemName}>{order.restaurant?.name || 'Order'}</Text>
                  <Text style={s.itemSub}>{order.customer?.name} • {new Date(order.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={s.itemValue}>₦{order.total.toLocaleString()}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {activeTab === 'users' && (
          <Animated.View entering={FadeInUp} key="users-view">
            <Text style={s.sectionTitle}>System Users ({users.length})</Text>
            {users.map((user) => (
              <View key={user._id} style={s.itemCard}>
                <View style={[s.itemIcon, { backgroundColor: COLORS.brown100 }]}>
                  <MaterialCommunityIcons name="account" size={20} color={COLORS.text} />
                </View>
                <View style={s.itemInfo}>
                  <Text style={s.itemName}>{user.name}</Text>
                  <Text style={s.itemSub}>{user.email} • {user.role.toUpperCase()}</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.border} />
              </View>
            ))}
          </Animated.View>
        )}

        {activeTab === 'restaurants' && (
          <Animated.View entering={FadeInUp} key="restaurants-view">
            <Text style={s.sectionTitle}>Managed Restaurants ({restaurants.length})</Text>
            {restaurants.map((res) => (
              <View key={res._id} style={s.itemCard}>
                <View style={[s.itemIcon, { backgroundColor: '#F9F0FF' }]}>
                  <MaterialCommunityIcons name="storefront" size={20} color="#722ED1" />
                </View>
                <View style={s.itemInfo}>
                  <Text style={s.itemName}>{res.name}</Text>
                  <Text style={s.itemSub}>Owner: {res.owner?.name || 'N/A'}</Text>
                </View>
                <View style={s.statusBadge}>
                  <Text style={s.statusText}>{res.isVerified ? 'VERIFIED' : 'PENDING'}</Text>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        <Pressable 
          style={s.logoutBtn}
          onPress={async () => {
            await logout();
            router.replace('/welcome');
          }}
        >
          <MaterialCommunityIcons name="logout-variant" size={20} color={COLORS.red} />
          <Text style={s.logoutText}>Sign Out of Admin</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { marginTop: 12, fontSize: 14, color: COLORS.textMuted, fontWeight: FONT.medium },
  
  header: {
    backgroundColor: '#111827',
    paddingHorizontal: 20,
    paddingBottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: { fontSize: 24, fontWeight: FONT.black, color: '#fff' },
  headerSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: FONT.bold, letterSpacing: 1 },
  refreshBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },

  scrollContent: { padding: 20, paddingBottom: 100 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 25 },
  statCard: {
    backgroundColor: COLORS.surface,
    width: (width - 52) / 2,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  statIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statValue: { fontSize: 18, fontWeight: FONT.black, color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: FONT.bold, marginTop: 4, textTransform: 'uppercase' },

  tabContainer: { flexDirection: 'row', backgroundColor: COLORS.brown100, borderRadius: 16, padding: 4, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  tabActive: { backgroundColor: COLORS.white, ...SHADOW.sm },
  tabText: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.textMuted },
  tabTextActive: { color: COLORS.text },

  sectionTitle: { fontSize: 16, fontWeight: FONT.black, color: COLORS.text, marginBottom: 15, marginLeft: 4 },
  
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center' },
  itemInfo: { flex: 1, marginLeft: 12 },
  itemName: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  itemSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  itemValue: { fontSize: 14, fontWeight: FONT.black, color: COLORS.text },

  statusBadge: { backgroundColor: '#F0FDF4', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 9, fontWeight: FONT.black, color: '#16A34A' },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 30,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
  },
  logoutText: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.red },
});
