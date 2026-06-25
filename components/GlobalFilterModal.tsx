import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View, Platform, ScrollView } from 'react-native';
import Animated, { FadeIn, SlideInDown, SlideOutDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';

interface GlobalFilterModalProps {
  visible: boolean;
  onClose: () => void;
}

const FILTERS = [
  { id: 'popular', label: 'Popular', icon: 'fire' },
  { id: 'rating', label: 'Top Rated', icon: 'star' },
  { id: 'price-low', label: 'Budget Friendly', icon: 'tag-outline' },
  { id: 'fast', label: 'Fastest Delivery', icon: 'lightning-bolt' },
  { id: 'verified', label: 'Verified Partners', icon: 'shield-check-outline' },
];

export function GlobalFilterModal({ visible, onClose }: GlobalFilterModalProps) {
  const insets = useSafeAreaInsets();
  const { activeGlobalFilter, setActiveGlobalFilter } = useApp();

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={s.overlay}>
        <Animated.View 
          entering={FadeIn.duration(300)} 
          exiting={FadeOut.duration(300)}
          style={StyleSheet.absoluteFill}
        >
          <Pressable style={s.blur} onPress={onClose} />
        </Animated.View>

        <Animated.View 
          entering={SlideInDown.duration(400)} 
          exiting={SlideOutDown.duration(300)}
          style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
        >
          <View style={s.header}>
            <View style={s.handle} />
            <Text style={s.title}>Global Filters</Text>
            <Text style={s.subtitle}>Apply filters across all services</Text>
          </View>

          <ScrollView style={s.content} showsVerticalScrollIndicator={false}>
            <View style={s.grid}>
              {FILTERS.map((f) => {
                const isActive = activeGlobalFilter === f.id;
                return (
                  <Pressable 
                    key={f.id} 
                    style={[s.filterItem, isActive && s.filterItemActive]}
                    onPress={() => {
                      setActiveGlobalFilter(isActive ? null : f.id);
                    }}
                  >
                    <View style={[s.iconBox, { backgroundColor: isActive ? COLORS.primary : COLORS.brown50 }]}>
                      <MaterialCommunityIcons 
                        name={f.icon as any} 
                        size={22} 
                        color={isActive ? '#fff' : COLORS.text} 
                      />
                    </View>
                    <Text style={[s.filterLabel, isActive && s.filterLabelActive]}>{f.label}</Text>
                    {isActive && (
                      <View style={s.activeCheck}>
                        <MaterialCommunityIcons name="check" size={12} color="#fff" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <Pressable style={s.applyBtn} onPress={onClose}>
            <Text style={s.applyBtnText}>Show Results</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  blur: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    ...SHADOW.lg,
  },
  header: { alignItems: 'center', marginBottom: 24 },
  handle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, marginBottom: 16 },
  title: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  content: { maxHeight: 400 },
  grid: { gap: 12 },
  filterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterItemActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '20', // subtle tint
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterLabel: {
    flex: 1,
    marginLeft: 16,
    fontSize: 15,
    fontWeight: FONT.semi,
    color: COLORS.text,
  },
  filterLabelActive: {
    color: COLORS.primary,
  },
  activeCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtn: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  applyBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: FONT.bold,
  },
});
