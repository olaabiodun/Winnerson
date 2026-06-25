import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import * as Haptics from 'expo-haptics';

const { width: W } = Dimensions.get('window');

import { COLORS, FONT } from '../../constants/theme';

const ADD_ONS = [
  { id: 'a1', name: 'Extra Cheese', price: 500 },
  { id: 'a2', name: 'Caramelized Onions', price: 300 },
  { id: 'a3', name: 'Bacon Strips', price: 800 },
  { id: 'a4', name: 'Gluten-Free Bun', price: 1000 },
];

export default function ProductDetail() {
  const { id, name: pName, price: pPrice, image: pImage, restaurantId } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addToCart, menuItems } = useApp();

  // Find the real product for modifiers
  const product = menuItems.find(m => m.id === id);
  const ADD_ONS = product?.options || [];
  
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [instructions, setInstructions] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [isRating, setIsRating] = useState(false);

  const handleRate = async (rate: number) => {
    setUserRating(rate);
    setIsRating(true);
    try {
      await api.post(`/restaurants/menu/${id}/rate`, { rating: rate });
      // Optionally show a toast or message
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.error('Rating error:', e);
    } finally {
      setIsRating(false);
    }
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddons(prev => 
      prev.includes(addonId) ? prev.filter(a => a !== addonId) : [...prev, addonId]
    );
  };

  const currentPrice = product?.price || Number(pPrice) || 5500;
  const totalPrice = currentPrice * quantity + 
    selectedAddons.reduce((acc, curr) => acc + (ADD_ONS.find(a => a.id === curr)?.price || 0), 0);

  // Resolve the image source
  const imageSource = React.useMemo(() => {
    if (product?.image) return product.image;
    if (typeof pImage === 'string' && pImage.startsWith('http')) return { uri: pImage };
    return pImage || require('../../assets/images/food.png');
  }, [product, pImage]);

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <Animated.ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* ── Image Header ── */}
        <View style={s.imageWrapper}>
          <Image source={imageSource} style={s.image} />
          <View style={s.imageOverlay} />
          
          <View style={[s.headerActions, { top: insets.top + 10 }]}>
            <Pressable onPress={() => router.back()} style={s.iconBtn}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.text} />
            </Pressable>
            <Pressable 
              style={s.iconBtn}
              onPress={async () => {
                try {
                  const result = await require('react-native').Share.share({
                    message: `Check out ${product?.name || pName} on Winnerson Network! Only ₦${(product?.price || pPrice)?.toLocaleString()}.`,
                    url: 'https://winnerson.com', // Replace with real deep link if available
                    title: product?.name || pName,
                  });
                } catch (error) {
                  console.error('Share error:', error);
                }
              }}
            >
              <MaterialCommunityIcons name="share-variant-outline" size={20} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        {/* ── Product Info ── */}
        <View style={s.content}>
          <Animated.View entering={FadeInUp.delay(200)}>
            <View style={s.titleRow}>
              <Text style={s.title}>{product?.name || pName || 'Signature BBQ Burger'}</Text>
              <View style={s.ratingBadge}>
                <MaterialCommunityIcons name="star" size={14} color={COLORS.accent} />
                <Text style={s.ratingText}>{product?.rating || '4.5'}</Text>
              </View>
            </View>
            <Text style={s.price}>₦{currentPrice.toLocaleString()}</Text>
            
            <Text style={s.description}>
              {product?.description || 'No description available for this item.'}
            </Text>

            <View style={s.nutritionRow}>
              <View style={s.nutritionItem}>
                <Text style={s.nutVal}>{product?.calories || 450}</Text>
                <Text style={s.nutLbl}>kcal</Text>
              </View>
              <View style={s.nutDivider} />
              <View style={s.nutritionItem}>
                <Text style={s.nutVal}>{product?.time || '20'}</Text>
                <Text style={s.nutLbl}>mins</Text>
              </View>
              <View style={s.nutDivider} />
              <View style={s.nutritionItem}>
                <Text style={s.nutVal}>{product?.reviews || 0}</Text>
                <Text style={s.nutLbl}>Reviews</Text>
              </View>
            </View>
          </Animated.View>

          {ADD_ONS.length > 0 && (
            <>
              <View style={s.divider} />
              <Animated.View entering={FadeInUp.delay(400)}>
                <Text style={s.sectionTitle}>Customize your meal</Text>
                <View style={s.addonsList}>
                  {ADD_ONS.map((addon) => (
                    <Pressable 
                      key={addon.id} 
                      style={[s.addonItem, selectedAddons.includes(addon.id) && s.addonItemActive]}
                      onPress={() => toggleAddon(addon.id)}
                    >
                      <View style={s.addonInfo}>
                        <View style={[s.checkbox, selectedAddons.includes(addon.id) && s.checkboxActive]}>
                          {selectedAddons.includes(addon.id) && <MaterialCommunityIcons name="check" size={12} color="#fff" />}
                        </View>
                        <Text style={s.addonName}>{addon.name}</Text>
                      </View>
                      <Text style={s.addonPrice}>+₦{addon.price.toLocaleString()}</Text>
                    </Pressable>
                  ))}
                </View>
              </Animated.View>
            </>
          )}

          <View style={s.divider} />

          {/* ── Special Instructions ── */}
          <Animated.View entering={FadeInUp.delay(500)}>
            <Text style={s.sectionTitle}>Special Instructions</Text>
            <TextInput
              placeholder="E.g. No onions, extra napkins..."
              placeholderTextColor={COLORS.textMuted}
              style={s.instructionInput}
              multiline
              value={instructions}
              onChangeText={setInstructions}
            />
          </Animated.View>

          <View style={s.divider} />

          {/* ── Rate Section ── */}
          <Animated.View entering={FadeInUp.delay(600)} style={s.rateSection}>
            <Text style={s.sectionTitle}>How was your meal?</Text>
            <Text style={s.rateSubtitle}>Your feedback helps others discover great food</Text>
            <View style={s.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable 
                  key={star} 
                  onPress={() => handleRate(star)}
                  style={s.starBtn}
                >
                  <MaterialCommunityIcons 
                    name={userRating >= star ? "star" : "star-outline"} 
                    size={32} 
                    color={userRating >= star ? COLORS.accent : COLORS.border} 
                  />
                </Pressable>
              ))}
            </View>
            {userRating > 0 && (
              <Text style={s.thanksText}>Thanks for your rating!</Text>
            )}
          </Animated.View>
        </View>
      </Animated.ScrollView>

      {/* ── Bottom Bar ── */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 15 }]}>
        <View style={s.qtySection}>
          <Pressable 
            style={s.qtyBtn} 
            onPress={() => setQuantity(q => Math.max(1, q - 1))}
          >
            <MaterialCommunityIcons name="minus" size={20} color={COLORS.text} />
          </Pressable>
          <Text style={s.qtyText}>{quantity}</Text>
          <Pressable 
            style={s.qtyBtn} 
            onPress={() => setQuantity(q => q + 1)}
          >
            <MaterialCommunityIcons name="plus" size={20} color={COLORS.text} />
          </Pressable>
        </View>

        <Pressable 
          style={s.addBtn}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            for(let i = 0; i < quantity; i++) {
              addToCart({
                id: id as string,
                name: (pName as string) || product?.name || 'Signature BBQ Burger',
                price: currentPrice,
                restaurant: (restaurantId as string) || (pName as string) || 'Winnerson Restaurant',
                restaurantId: restaurantId as string,
                image: product?.image || pImage || require('../../assets/images/food.png')
              });
            }
            router.back();
          }}
        >
          <Text style={s.addBtnText}>Add to Cart</Text>
          <View style={s.priceTag}>
            <Text style={s.priceTagText}>₦{totalPrice.toLocaleString()}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.surface },
  
  imageWrapper: {
    height: 320,
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  headerActions: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
      android: { elevation: 6 },
    }),
  },

  content: {
    padding: 24,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -30,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 26,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: FONT.bold,
    color: COLORS.primary,
  },
  price: {
    fontSize: 22,
    fontWeight: FONT.bold,
    color: COLORS.primary,
    marginTop: 8,
  },
  description: {
    fontSize: 15,
    color: COLORS.textSub,
    lineHeight: 22,
    marginTop: 16,
  },

  nutritionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    backgroundColor: COLORS.primaryLight,
    padding: 16,
    borderRadius: 20,
  },
  nutritionItem: {
    flex: 1,
    alignItems: 'center',
  },
  nutVal: {
    fontSize: 16,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  nutLbl: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  nutDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 24,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginBottom: 16,
  },
  addonsList: {
    gap: 12,
  },
  addonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  addonItemActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  addonInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  addonName: {
    fontSize: 14,
    fontWeight: FONT.medium,
    color: COLORS.text,
  },
  addonPrice: {
    fontSize: 14,
    fontWeight: FONT.bold,
    color: COLORS.textSub,
  },

  instructionInput: {
    height: 100,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 20,
    padding: 16,
    textAlignVertical: 'top',
    fontSize: 14,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  qtySection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    padding: 4,
  },
  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  qtyText: {
    fontSize: 16,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginHorizontal: 16,
  },
  addBtn: {
    flex: 1,
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    ...Platform.select({
      ios: { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 15 },
      android: { elevation: 8 },
    }),
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: FONT.bold,
  },
  priceTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priceTagText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: FONT.black,
  },
  
  /* ── Rate Section ── */
  rateSection: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  rateSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginBottom: 16,
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  starBtn: {
    padding: 5,
  },
  thanksText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.green,
    fontWeight: FONT.bold,
  },
});
