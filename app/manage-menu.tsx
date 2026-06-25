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
  Image,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function ManageMenuScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { menuItems, toggleItemAvailability } = useApp();

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Menu Management</Text>
        <Pressable onPress={() => router.push('/add-menu-item' as any)} style={s.addBtnHeader}>
          <MaterialCommunityIcons name="plus" size={24} color={COLORS.primary} />
        </Pressable>
      </View>

      <FlatList
        data={menuItems}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 100)} style={s.itemCard}>
            <Image 
              source={item.image || { uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }} 
              style={[s.itemImage, !item.available && { opacity: 0.5 }]} 
            />
            <View style={s.itemInfo}>
              <View style={s.nameRow}>
                <Text style={[s.itemName, !item.available && s.disabledText]}>{item.name}</Text>
                <View style={[s.statusDot, { backgroundColor: item.available ? COLORS.green : COLORS.red }]} />
              </View>
              <Text style={s.itemCategory}>{item.category}</Text>
              <Text style={s.itemPrice}>₦{item.price.toLocaleString()}</Text>
            </View>
            <View style={s.actions}>
              <Pressable 
                style={[s.toggleBtn, { backgroundColor: item.available ? COLORS.brown100 : COLORS.primaryLight }]}
                onPress={() => toggleItemAvailability(item.id)}
              >
                <MaterialCommunityIcons 
                  name={item.available ? "eye-off-outline" : "eye-outline"} 
                  size={20} color={item.available ? COLORS.textMuted : COLORS.primary} 
                />
              </Pressable>
              <Pressable style={s.editBtn}>
                <MaterialCommunityIcons name="pencil-outline" size={20} color={COLORS.textSecond} />
              </Pressable>
            </View>
          </Animated.View>
        )}
        ListEmptyComponent={
          <View style={s.emptyBox}>
            <MaterialCommunityIcons name="food-apple-outline" size={60} color={COLORS.border} />
            <Text style={s.emptyTitle}>Your menu is empty</Text>
            <Text style={s.emptySub}>Start adding delicious food items to your restaurant</Text>
            <Pressable style={s.addBtnLarge} onPress={() => router.push('/add-menu-item' as any)}>
              <Text style={s.addBtnLargeText}>Add Your First Dish</Text>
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
  addBtnHeader: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.primaryLight },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    ...SHADOW.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  itemImage: { width: 80, height: 80, borderRadius: 16 },
  itemInfo: { flex: 1, marginLeft: 16 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemName: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  disabledText: { color: COLORS.textMuted, textDecorationLine: 'line-through' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  itemCategory: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  itemPrice: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.primary, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10 },
  toggleBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  editBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.brown50, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { alignItems: 'center', marginTop: 80, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.textMuted, marginTop: 8, textAlign: 'center', lineHeight: 20 },
  addBtnLarge: { backgroundColor: COLORS.primary, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 16, marginTop: 24, ...SHADOW.md },
  addBtnLargeText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
});
