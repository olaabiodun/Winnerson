import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, RADIUS, SHADOW } from '@/constants/theme';

export interface ProfileActionItem {
  icon: string;
  title: string;
  sub?: string;
  color?: string;
  onPress?: () => void;
}

export interface ProfileSection {
  title?: string;
  items: ProfileActionItem[];
}

interface ProfileTemplateProps {
  title: string;
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
  stats: Array<{ label: string; value: string | number }>;
  sections: ProfileSection[];
  footer?: string;
  onSwitchRole?: () => void;
}

function ProfileActionRow({ item, isLast }: { item: ProfileActionItem; isLast: boolean }) {
  return (
    <Pressable 
      style={({ pressed }) => [s.actionRow, pressed && { backgroundColor: COLORS.brown50 }]} 
      onPress={item.onPress}
    >
      <View style={[s.actionIconBox, { backgroundColor: COLORS.primaryLight }]}>
        <MaterialCommunityIcons name={item.icon as any} size={20} color={COLORS.primary} />
      </View>
      <View style={s.actionContent}>
        <Text style={[s.actionTitle, { color: item.color || COLORS.text }]}>{item.title}</Text>
        {item.sub && <Text style={s.actionSub}>{item.sub}</Text>}
      </View>
      <MaterialCommunityIcons name="chevron-right" size={18} color={COLORS.border} />
      {!isLast && <View style={s.divider} />}
    </Pressable>
  );
}

export function ProfileTemplate({ title, user, stats, sections, footer, onSwitchRole }: ProfileTemplateProps) {
  const insets = useSafeAreaInsets();
  
  const getInitials = (name: string) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <View style={s.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={[s.header, { paddingTop: insets.top + 20 }]}>
          <Text style={s.headerTitle}>{title}</Text>
          <View style={s.headerActions}>
            {onSwitchRole && (
              <Pressable style={s.headerBtn} onPress={onSwitchRole}>
                <MaterialCommunityIcons name="apps" size={20} color={COLORS.primary} />
              </Pressable>
            )}
          </View>
        </View>

        {/* User Card */}
        <Animated.View entering={FadeInUp.delay(100).springify()} style={s.userCard}>
          <View style={s.avatarWrap}>
            {user.avatar ? (
              <Image source={{ uri: user.avatar }} style={s.avatar} />
            ) : (
              <View style={[s.avatar, s.initialAvatar]}>
                <Text style={s.initialText}>{getInitials(user.name)}</Text>
              </View>
            )}
            <Pressable style={s.cameraBtn}>
              <MaterialCommunityIcons name="camera" size={14} color="#fff" />
            </Pressable>
          </View>
          <Text style={s.userName}>{user.name || 'User'}</Text>
          <Text style={s.userEmail}>{user.email}</Text>
          
          <View style={s.statsRow}>
            {stats.map((stat, i) => (
              <React.Fragment key={i}>
                <View style={s.statItem}>
                  <Text style={s.statVal}>{stat.value}</Text>
                  <Text style={s.statLbl}>{stat.label}</Text>
                </View>
                {i < stats.length - 1 && <View style={s.statDivider} />}
              </React.Fragment>
            ))}
          </View>
        </Animated.View>

        {/* Sections */}
        {sections.map((section, idx) => (
          <Animated.View key={idx} entering={FadeInUp.delay(200 + idx * 100)} style={s.section}>
            {section.title && <Text style={s.sectionLabel}>{section.title}</Text>}
            <View style={s.sectionCard}>
              {section.items.map((item, i) => (
                <ProfileActionRow 
                  key={i} 
                  item={item} 
                  isLast={i === section.items.length - 1} 
                />
              ))}
            </View>
          </Animated.View>
        ))}

        {footer && <Text style={s.footerText}>{footer}</Text>}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: { fontSize: 24, fontWeight: FONT.bold, color: COLORS.text },
  headerActions: { flexDirection: 'row', gap: 10 },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  userCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    borderRadius: 32,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.md,
  },
  avatarWrap: { width: 90, height: 90, marginBottom: 12 },
  avatar: { width: '100%', height: '100%', borderRadius: 45 },
  cameraBtn: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: COLORS.surface,
  },
  userName: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text },
  userEmail: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  statsRow: {
    flexDirection: 'row', marginTop: 20, width: '100%',
    justifyContent: 'center', gap: 20,
  },
  statItem: { alignItems: 'center', flex: 1 },
  statVal: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  statLbl: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  statDivider: { width: 1, height: 24, backgroundColor: COLORS.border },
  section: { marginTop: 24, paddingHorizontal: 20 },
  sectionLabel: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 10, marginLeft: 4 },
  sectionCard: {
    backgroundColor: COLORS.surface, borderRadius: 24,
    overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border,
  },
  actionRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  actionIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionContent: { flex: 1 },
  actionTitle: { fontSize: 14, fontWeight: FONT.semi },
  actionSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  divider: { position: 'absolute', bottom: 0, left: 66, right: 0, height: 1, backgroundColor: COLORS.borderLight },
  footerText: { textAlign: 'center', marginTop: 32, color: COLORS.border, fontSize: 11, fontWeight: FONT.medium },
  initialAvatar: { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  initialText: { color: '#fff', fontSize: 28, fontWeight: FONT.bold, letterSpacing: 1 },
});
