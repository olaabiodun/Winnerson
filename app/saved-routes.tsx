import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import Animated, { FadeInDown, SlideInRight } from 'react-native-reanimated';

export default function SavedRoutesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, removeSavedRoute, addSavedRoute } = useApp();

  const handleAdd = () => {
    Alert.prompt(
      'New Saved Route',
      'Enter route name (e.g. Lagos to Ibadan)',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Save', 
          onPress: (val) => {
            if (val) addSavedRoute(val);
          } 
        }
      ]
    );
  };

  const handleRemove = (route: string) => {
    Alert.alert(
      'Remove Route',
      `Are you sure you want to remove "${route}" from your saved routes?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => removeSavedRoute(route) 
        }
      ]
    );
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Saved Routes</Text>
        <Pressable onPress={handleAdd} style={s.addHeaderBtn}>
          <MaterialCommunityIcons name="plus" size={24} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {user.savedRoutes.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconBox}>
              <MaterialCommunityIcons name="map-marker-off-outline" size={60} color={COLORS.border} />
            </View>
            <Text style={s.emptyTitle}>No Saved Routes</Text>
            <Text style={s.emptySub}>Routes you save for quick access will appear here.</Text>
            <Pressable style={s.emptyAddBtn} onPress={handleAdd}>
              <Text style={s.emptyAddBtnText}>Add Your First Route</Text>
            </Pressable>
          </View>
        ) : (
          user.savedRoutes.map((route, i) => (
            <Animated.View 
              key={route} 
              entering={FadeInDown.delay(i * 100)} 
              style={s.routeCard}
            >
              <View style={s.routeIconBox}>
                <MaterialCommunityIcons name="map-marker-path" size={24} color={COLORS.primary} />
              </View>
              <View style={s.routeInfo}>
                <Text style={s.routeName}>{route}</Text>
                <Text style={s.routeSub}>Quick Booking Enabled</Text>
              </View>
              <Pressable style={s.deleteBtn} onPress={() => handleRemove(route)}>
                <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.red} />
              </Pressable>
            </Animated.View>
          ))
        )}

        <View style={s.tipBox}>
          <MaterialCommunityIcons name="lightbulb-on-outline" size={20} color={COLORS.primary} />
          <Text style={s.tipText}>Saved routes help you find and book bus trips faster from your dashboard.</Text>
        </View>
      </ScrollView>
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
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  addHeaderBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  content: { padding: 20 },
  routeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  routeIconBox: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  routeInfo: { flex: 1, marginLeft: 16 },
  routeName: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  routeSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  deleteBtn: { padding: 8 },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyIconBox: { marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text },
  emptySub: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 8, paddingHorizontal: 40 },
  emptyAddBtn: { marginTop: 24, backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  emptyAddBtnText: { color: '#fff', fontWeight: FONT.bold },
  tipBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 16,
    marginTop: 30,
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  tipText: { flex: 1, fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },
});
