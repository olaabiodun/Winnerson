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
  Linking,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function MyTicketsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { myTickets } = useApp();

  const handleCall = (phone?: string) => {
    const number = phone || '08012345678'; // Default mock
    Linking.openURL(`tel:${number}`);
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>My Bus Tickets</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={myTickets}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 100)} style={s.ticketCard}>
            <View style={s.ticketTop}>
              <View style={s.routeInfo}>
                <View style={s.cityRow}>
                  <Text style={s.cityName}>{item.route.from}</Text>
                  <MaterialCommunityIcons name="bus-side" size={20} color={COLORS.primary} style={{ marginHorizontal: 10 }} />
                  <Text style={s.cityName}>{item.route.to}</Text>
                </View>
                <Text style={s.timeText}>{item.route.departureTime} • {item.route.duration}</Text>
              </View>
              <View style={s.priceBadge}>
                <Text style={s.priceText}>₦{item.route.price.toLocaleString()}</Text>
              </View>
            </View>

            <View style={s.dashedLine} />

            <View style={s.ticketDetails}>
              <View style={s.detailCol}>
                <Text style={s.detailLabel}>PASSENGER</Text>
                <Text style={s.detailVal}>Confirmed</Text>
              </View>
              <View style={s.detailCol}>
                <Text style={s.detailLabel}>SEAT NO.</Text>
                <Text style={s.detailVal}>{item.seatNumber}</Text>
              </View>
              <View style={s.detailCol}>
                <Text style={s.detailLabel}>BUS TYPE</Text>
                <Text style={s.detailVal}>{item.route.busType}</Text>
              </View>
            </View>

            <View style={s.ticketFooter}>
              <View style={s.driverBox}>
                <View style={s.driverAvatar}>
                  <MaterialCommunityIcons name="account" size={20} color={COLORS.textMuted} />
                </View>
                <View>
                  <Text style={s.driverName}>{item.route.driverName}</Text>
                  <Text style={s.driverSub}>Professional Driver</Text>
                </View>
              </View>
              <Pressable style={s.callBtn} onPress={() => handleCall()}>
                <MaterialCommunityIcons name="phone" size={20} color="#fff" />
                <Text style={s.callBtnText}>Call Driver</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}
        ListEmptyComponent={
          <View style={s.emptyBox}>
            <MaterialCommunityIcons name="ticket-outline" size={60} color={COLORS.border} />
            <Text style={s.emptyTitle}>No tickets found</Text>
            <Text style={s.emptySub}>Book a trip to see your tickets here</Text>
            <Pressable style={s.browseBtn} onPress={() => router.push('/(tabs)/explore' as any)}>
              <Text style={s.browseBtnText}>Browse Trips</Text>
            </Pressable>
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
  ticketCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    marginBottom: 20,
    ...SHADOW.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  ticketTop: { padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  routeInfo: { flex: 1 },
  cityRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  cityName: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  timeText: { fontSize: 13, color: COLORS.textMuted, fontWeight: FONT.medium },
  priceBadge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  priceText: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.primary },
  dashedLine: { height: 1, width: '100%', borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed', marginVertical: 4 },
  ticketDetails: { padding: 20, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: COLORS.brown50 },
  detailCol: { gap: 4 },
  detailLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: FONT.bold },
  detailVal: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  ticketFooter: { padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  driverBox: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  driverAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.brown100, justifyContent: 'center', alignItems: 'center' },
  driverName: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  driverSub: { fontSize: 11, color: COLORS.textMuted },
  callBtn: { backgroundColor: COLORS.green, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  callBtnText: { color: '#fff', fontSize: 13, fontWeight: FONT.bold },
  emptyBox: { alignItems: 'center', marginTop: 100, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.textMuted, marginTop: 8, textAlign: 'center' },
  browseBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 16, marginTop: 24 },
  browseBtnText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
});
