import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Animated, { FadeInRight, Layout } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS, FONT } from '../constants/theme';

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setData(res.map((n: any) => ({
        ...n,
        id: n._id,
        unread: !n.isRead,
        time: formatTime(n.createdAt)
      })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all', {});
      setData(prev => prev.map(n => ({ ...n, unread: false })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <View style={s.headerRow}>
          <Pressable onPress={() => router.back()} style={s.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
          </Pressable>
          <Text style={s.headerTitle}>Notifications</Text>
          <Pressable onPress={markAllRead}>
            <Text style={s.markReadText}>Mark all as read</Text>
          </Pressable>
        </View>
      </View>

      {loading && (
        <View style={{ padding: 20 }}>
            <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      <FlatList
        data={data}
        contentContainerStyle={[s.list, { paddingBottom: insets.bottom + 20 }]}
        keyExtractor={item => item.id}
        refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => {
                setRefreshing(true);
                fetchNotifications();
            }} />
        }
        ListEmptyComponent={!loading ? (
            <View style={s.emptyBox}>
                <MaterialCommunityIcons name="bell-off-outline" size={48} color={COLORS.textMuted} />
                <Text style={s.emptyText}>No notifications yet</Text>
            </View>
        ) : null}
        renderItem={({ item, index }) => (
          <Animated.View 
            entering={FadeInRight.delay(index * 100)} 
            layout={Layout.springify()}
          >
            <Pressable 
              style={[s.notifCard, item.unread && s.notifUnread]}
              onPress={async () => {
                if (item.unread) {
                  try {
                    await api.patch(`/notifications/${item.id}/read`, {});
                    setData(prev => prev.map(n => n.id === item.id ? { ...n, unread: false } : n));
                  } catch (e) {}
                }
                
                if (item.type === 'order' && item.metadata?.orderId) {
                  router.push(`/order/${item.metadata.orderId}`);
                }
              }}
            >
              <View style={[s.iconBox, { backgroundColor: item.color + '15' }]}>
                <MaterialCommunityIcons name={item.icon as any} size={18} color={item.color} />
              </View>
              <View style={s.content}>
                <View style={s.notifHeader}>
                  <Text style={s.notifTitle}>{item.title}</Text>
                  <Text style={s.notifTime}>{item.time}</Text>
                </View>
                <Text style={s.notifMsg} numberOfLines={2}>{item.message}</Text>
              </View>
              {item.unread && <View style={s.unreadDot} />}
            </Pressable>
          </Animated.View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  markReadText: {
    fontSize: 12,
    fontWeight: FONT.bold,
    color: COLORS.primary,
  },
  
  list: { padding: 14 },
  
  notifCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  notifUnread: {
    borderColor: COLORS.primary + '20',
    backgroundColor: '#FFFBF9',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  notifTitle: {
    fontSize: 13.5,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  notifTime: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  notifMsg: {
    fontSize: 11.5,
    color: COLORS.textSub,
    lineHeight: 16,
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginLeft: 8,
  },
  emptyBox: {
    paddingTop: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 10,
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
  },
});
