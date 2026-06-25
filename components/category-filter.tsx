import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import Animated, {
    FadeInRight,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Category {
  id: string;
  name: string;
  icon: string;
}

interface CategoryFilterProps {
  categories: Category[];
  onSelect: (categoryId: string) => void;
  selected?: string;
}

export const CategoryFilter = ({
  categories,
  onSelect,
  selected,
}: CategoryFilterProps) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      scrollEventThrottle={16}
      style={styles.container}
      contentContainerStyle={styles.content}>
      {categories.map((category, index) => (
        <CategoryButton
          key={category.id}
          category={category}
          isSelected={selected === category.id}
          onPress={() => onSelect(category.id)}
          colors={colors}
          index={index}
        />
      ))}
    </ScrollView>
  );
};

interface CategoryButtonProps {
  category: Category;
  isSelected: boolean;
  onPress: () => void;
  colors: typeof Colors.light;
  index: number;
}

const CategoryButton = ({
  category,
  isSelected,
  onPress,
  colors,
  index,
}: CategoryButtonProps) => {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 10, mass: 0.5 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 50).springify()}
      style={[styles.buttonWrapper, animatedStyle]}>
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.button,
          {
            backgroundColor: isSelected ? colors.tint : colors.surface,
            borderColor: isSelected ? colors.tint : colors.border,
          },
        ]}>
        <Text style={styles.icon}>{category.icon}</Text>
        <Text
          style={[
            styles.label,
            {
              color: isSelected ? '#fff' : colors.text,
              fontWeight: isSelected ? '600' : '500',
            },
          ]}>
          {category.name}
        </Text>
      </AnimatedPressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    maxHeight: 50,
  },
  content: {
    paddingHorizontal: 12,
    gap: 8,
    paddingVertical: 2,
  },
  buttonWrapper: {
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  icon: {
    fontSize: 14,
  },
  label: {
    fontSize: 12,
  },
});
