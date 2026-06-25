import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  Pressable,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';

export default function ExploreListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { type, title } = useLocalSearchParams();
  const { addToCart } = useApp();
  
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let endpoint = '';
        if (type === 'trending') endpoint = '/restaurants/trending';
        else if (type === 'featured') endpoint = '/restaurants/menu/all';
        else if (type === 'near-you') endpoint = '/restaurants';
        
        const res = await api.get(endpoint);
        
        const mapped = res.map((item: any) => ({
          ...item,
          id: item._id || item.id,
          image: typeof item.image === 'string' ? { uri: item.image } : item.image || require('../assets/images/food.png')
        }));
        
        setData(mapped);
      } catch (err) {
        console.error('List fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [type]);

  const renderItem = ({ item }: { item: any }) => {
    if (type === 'near-you') {
        return (
            <Pressable 
              style={s.restRow}
              onPress={() => router.push(`/restaurant/${item.id}`)}
            >
              <Image source={item.image} style={s.restImage} />
              <View style={s.restInfo}>
                <Text style={s.restName}>{item.name}</Text>
                <Text style={s.restCuisine}>{item.cuisine || 'Nigerian · Continental'}</Text>
                <View style={s.restMeta}>
                  <MaterialCommunityIcons name="star" size={12} color={COLORS.accent} />
                  <Text style={s.restRating}>{item.rating || '4.5'}</Text>
                  <Text style={s.restTime}> • {item.deliveryTime || '20-30 min'}</Text>
                </View>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.border} />
            </Pressable>
        );
    }

    return (
        <Pressable 
          style={s.dishRow}
          onPress={() => router.push({
            pathname: '/product/[id]',
            params: { 
              id: item.id, 
              name: item.name, 
              price: item.price, 
              image: item.imageUri || item.image,
              restaurantId: item.restaurant?._id || item.restaurant
            }
          })}
        >
          <Image source={item.image} style={s.dishImage} />
          <View style={s.dishInfo}>
            <Text style={s.dishName}>{item.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 2 }}>
              <Text style={s.dishCat}>{item.category || 'General'}</Text>
              {type === 'trending' && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                  <MaterialCommunityIcons name="fire" size={12} color="#FF6B35" />
                  <Text style={{ fontSize: 11, color: '#FF6B35', fontWeight: '600' }}>Trending</Text>
                </View>
              )}
            </View>
            <Text style={s.dishPrice}>₦{item.price.toLocaleString()}</Text>
          </View>
          <Pressable 
            style={s.addBtn}
            onPress={() => addToCart({
              ...item,
              restaurantId: item.restaurant?._id || item.restaurant
            })}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
          </Pressable>
        </Pressable>
    );
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>{title || 'Explore'}</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }}
          ListEmptyComponent={
            <View style={s.center}>
              <Text style={s.emptyText}>No items found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 16, backgroundColor: COLORS.surface,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, ...SHADOW.sm,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyText: { color: COLORS.textMuted, fontSize: 14 },

  restRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface,
    padding: 12, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  restImage: { width: 60, height: 60, borderRadius: 12 },
  restInfo: { flex: 1, marginLeft: 12 },
  restName: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  restCuisine: { fontSize: 12, color: COLORS.textMuted, marginVertical: 2 },
  restMeta: { flexDirection: 'row', alignItems: 'center' },
  restRating: { fontSize: 12, fontWeight: FONT.bold, marginLeft: 4 },
  restTime: { fontSize: 12, color: COLORS.textMuted },

  dishRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface,
    padding: 12, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  dishImage: { width: 70, height: 70, borderRadius: 12 },
  dishInfo: { flex: 1, marginLeft: 12 },
  dishName: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  dishCat: { fontSize: 12, color: COLORS.textMuted, marginVertical: 2 },
  dishPrice: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.primary },
  addBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
});
