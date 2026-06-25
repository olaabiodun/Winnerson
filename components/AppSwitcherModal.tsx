import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import Animated, { FadeIn, SlideInDown, SlideOutDown, Easing, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, ROLE_CONFIG, UserRole } from '@/constants/theme';

interface AppSwitcherModalProps {
  visible: boolean;
  onClose: () => void;
  currentRole: UserRole | null;
}

export function AppSwitcherModal({ visible, onClose, currentRole }: AppSwitcherModalProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleSwitch = (role: UserRole) => {
    onClose();
    const routeMap: Record<UserRole, string> = {
      customer: '/(tabs)/',
      passenger: '/(passenger)/buses',
      driver: '/(driver)/routes',
      owner: '/(owner)/dashboard',
    };
    router.push(routeMap[role] as any);
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={s.modalOverlay}>
        <Animated.View 
          entering={FadeIn.duration(300)} 
          exiting={FadeOut.duration(300)}
          style={StyleSheet.absoluteFill}
        >
          <Pressable style={s.modalBlur} onPress={onClose} />
        </Animated.View>
        
        <Animated.View 
          entering={SlideInDown.duration(400).easing(Easing.out(Easing.quad))} 
          exiting={SlideOutDown.duration(300).easing(Easing.in(Easing.quad))}
          style={[s.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
        >
          <View style={s.modalHeader}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Switch Service</Text>
            <Pressable onPress={onClose} style={s.modalClose}>
              <MaterialCommunityIcons name="close" size={20} color={COLORS.textMuted} />
            </Pressable>
          </View>

          <View style={s.modalBody}>
            {(Object.keys(ROLE_CONFIG) as UserRole[]).map((roleKey) => {
              const config = ROLE_CONFIG[roleKey];
              const isCurrent = currentRole === roleKey;
              return (
                <Pressable
                  key={roleKey}
                  style={[s.roleItem, isCurrent && { backgroundColor: config.accent + '10', borderColor: config.accent }]}
                  onPress={() => handleSwitch(roleKey)}
                >
                  <View style={[s.roleIcon, { backgroundColor: config.accent }]}>
                    <MaterialCommunityIcons name={config.icon as any} size={20} color="#fff" />
                  </View>
                  <View style={s.roleInfo}>
                    <Text style={s.roleName}>{config.label}</Text>
                    <Text style={s.roleDesc}>{config.description}</Text>
                  </View>
                  {isCurrent && (
                    <MaterialCommunityIcons name="check-circle" size={20} color={config.accent} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBlur: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 32,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: -4 } },
      android: { elevation: 10 },
    }),
  },
  modalHeader: {
    paddingTop: 12,
    paddingBottom: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalHandle: {
    width: 36,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginBottom: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  modalClose: { position: 'absolute', right: 16, top: 20 },
  modalBody: { padding: 12, paddingTop: 8 },
  roleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleInfo: { flex: 1 },
  roleName: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  roleDesc: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, lineHeight: 14 },
});
