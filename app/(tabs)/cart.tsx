import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInRight,
  Layout,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS, FONT } from '../../constants/theme';

const INITIAL_CART = [
  { id: '1', name: 'Truffle Wagyu Burger', price: 8500, restaurant: 'The Grill House', quantity: 1, image: require('../../assets/images/food.png') },
  { id: '2', name: 'Loaded Fries', price: 2500, restaurant: 'The Grill House', quantity: 2, image: require('../../assets/images/food.png') },
];

import { useApp } from '@/contexts/AppContext';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { cart, updateQty, cartTotal } = useApp();

  const subtotal = cartTotal;
  const delivery = subtotal > 0 ? 500 : 0;
  const total = subtotal + delivery;

  if (cart.length === 0) {
    return (
      <View style={[s.root, s.emptyWrap]}>
        <StatusBar style="dark" />
        <MaterialCommunityIcons name="cart-off" size={80} color={COLORS.border} />
        <Text style={s.emptyTitle}>Your cart is empty</Text>
        <Text style={s.emptySub}>{"Looks like you haven't added anything to your cart yet."}</Text>
        <Pressable style={s.shopBtn} onPress={() => router.push('/(tabs)')}>
          <Text style={s.shopBtnText}>Start Ordering</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Text style={s.headerTitle}>My Cart</Text>
        <Text style={s.itemCount}>{cart.length} items</Text>
      </View>

      <FlatList
        data={cart}
        contentContainerStyle={[s.list, { paddingBottom: insets.bottom + 120 }]}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => (
          <Animated.View 
            entering={FadeInDown.delay(index * 100)} 
            layout={Layout.springify()}
            style={s.cartItem}
          >
            <Image source={item.image} style={s.itemThumb} />
            <View style={s.itemInfo}>
              <View>
                <Text style={s.itemName}>{item.name}</Text>
                <Text style={s.itemRes}>{item.restaurant?.name || item.restaurant}</Text>
              </View>
              <Text style={s.itemPrice}>₦{(item.price * item.qty).toLocaleString()}</Text>
            </View>
            
            <View style={s.qtySection}>
              <Pressable style={s.qtyBtn} onPress={() => updateQty(item.id, item.qty - 1)}>
                <MaterialCommunityIcons name="minus" size={16} color={COLORS.text} />
              </Pressable>
              <Text style={s.qtyText}>{item.qty}</Text>
              <Pressable style={s.qtyBtn} onPress={() => updateQty(item.id, item.qty + 1)}>
                <MaterialCommunityIcons name="plus" size={16} color={COLORS.text} />
              </Pressable>
            </View>
          </Animated.View>
        )}
        ListFooterComponent={
          <View style={s.summary}>
            <Text style={s.summaryTitle}>Order Summary</Text>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Subtotal</Text>
              <Text style={s.summaryVal}>₦{subtotal.toLocaleString()}</Text>
            </View>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Delivery Fee</Text>
              <Text style={s.summaryVal}>₦{delivery.toLocaleString()}</Text>
            </View>
            <View style={s.summaryDivider} />
            <View style={s.summaryRow}>
              <Text style={s.totalLabel}>Total</Text>
              <Text style={s.totalVal}>₦{total.toLocaleString()}</Text>
            </View>
          </View>
        }
      />

      {/* Checkout Bar */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 15 }]}>
        <Pressable style={s.checkoutBtn} onPress={() => router.push('/checkout')}>
          <Text style={s.checkoutText}>Proceed to Checkout</Text>
          <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
        </Pressable>
      </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  itemCount: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
  },

  list: { padding: 20 },
  
  cartItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  itemThumb: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
  itemInfo: {
    flex: 1,
    marginHorizontal: 15,
    justifyContent: 'space-between',
    height: 70,
    paddingVertical: 2,
  },
  itemName: {
    fontSize: 15,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  itemRes: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: FONT.bold,
    color: COLORS.primary,
  },

  qtySection: {
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    padding: 4,
    borderRadius: 12,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },

  summary: {
    marginTop: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSub,
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: FONT.semi,
    color: COLORS.text,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: FONT.bold,
    color: COLORS.primary,
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  checkoutBtn: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  checkoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: FONT.bold,
  },

  emptyWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginTop: 20,
  },
  emptySub: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },
  shopBtn: {
    marginTop: 30,
    paddingHorizontal: 30,
    paddingVertical: 15,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
  },
  shopBtnText: {
    color: '#fff',
    fontWeight: FONT.bold,
    fontSize: 15,
  },
});
