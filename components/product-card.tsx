import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  onPress?: () => void;
  onAddCart?: () => void;
}

export const ProductCard = ({
  id,
  name,
  price,
  originalPrice,
  image,
  rating,
  onPress,
  onAddCart,
}: ProductCardProps) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [isPressed, setIsPressed] = useState(false);

  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  const handlePressIn = () => {
    setIsPressed(true);
    scale.value = withSpring(0.95, { damping: 10, mass: 0.5 });
  };

  const handlePressOut = () => {
    setIsPressed(false);
    scale.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const hasDiscount = originalPrice && originalPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  return (
    <Animated.View
      entering={FadeInDown.springify()}
      style={[styles.container, animatedStyle]}>
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}>
        {/* Image Container */}
        <View
          style={[
            styles.imageContainer,
            { backgroundColor: colors.background },
          ]}>
          <Text style={[styles.imagePlaceholder, { color: colors.icon }]}>
            {image}
          </Text>

          {/* Discount Badge */}
          {hasDiscount && (
            <View
              style={[
                styles.discountBadge,
                { backgroundColor: colors.error },
              ]}>
              <Text style={styles.discountText}>-{discountPercent}%</Text>
            </View>
          )}

          {/* Rating Badge */}
          <View
            style={[
              styles.ratingBadge,
              { backgroundColor: 'rgba(0,0,0,0.6)' },
            ]}>
            <Text style={styles.ratingText}>⭐ {rating}</Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text
            style={[styles.name, { color: colors.text }]}
            numberOfLines={2}>
            {name}
          </Text>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={[styles.price, { color: colors.tint }]}>
              ${price}
            </Text>
            {hasDiscount && (
              <Text
                style={[
                  styles.originalPrice,
                  { color: colors.icon },
                ]}>
                ${originalPrice}
              </Text>
            )}
          </View>

          {/* Add to Cart Button */}
          <Pressable
            onPress={onAddCart}
            style={[
              styles.addButton,
              { backgroundColor: colors.tint },
            ]}>
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 0.5,
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  imageContainer: {
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imagePlaceholder: {
    fontSize: 48,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  content: {
    padding: 10,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 18,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  addButton: {
    paddingVertical: 7,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
