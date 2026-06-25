import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CartIcon } from './cart-icon';

interface HeaderProps {
  title: string;
  cartCount?: number;
  onCartPress?: () => void;
  showBack?: boolean;
  onBackPress?: () => void;
}

export const Header = ({
  title,
  cartCount = 0,
  onCartPress,
  showBack = false,
  onBackPress,
}: HeaderProps) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeInDown.springify()}
      style={[
        styles.header,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
          paddingTop: insets.top + 10,
        },
      ]}>
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          {showBack && (
            <Pressable
              onPress={onBackPress}
              style={styles.backButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={styles.backIcon}>←</Text>
            </Pressable>
          )}
          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                marginLeft: showBack ? 8 : 0,
              },
            ]}>
            {title}
          </Text>
        </View>
        <CartIcon count={cartCount} onPress={onCartPress} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: 1,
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
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    padding: 4,
  },
  backIcon: {
    fontSize: 20,
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
});
