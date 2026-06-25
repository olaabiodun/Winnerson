import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT, RADIUS, SHADOW } from '@/constants/theme';

// ─── Section Header ──────────────────────────────────────────────────────────
export function SectionHeader({
  title, subtitle, action, actionLabel,
}: { title: string; subtitle?: string; action?: () => void; actionLabel?: string }) {
  return (
    <View style={sh.row}>
      <View>
        <Text style={sh.title}>{title}</Text>
        {subtitle && <Text style={sh.sub}>{subtitle}</Text>}
      </View>
      {action && actionLabel && (
        <Text style={sh.action} onPress={action}>{actionLabel}</Text>
      )}
    </View>
  );
}
const sh = StyleSheet.create({
  row:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  title:  { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  sub:    { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  action: { fontSize: 12, fontWeight: FONT.semi, color: COLORS.brown600 },
});

// ─── Badge ───────────────────────────────────────────────────────────────────
interface BadgeProps { label: string; color?: string; bg?: string; size?: 'xs' | 'sm' | 'md' }
export function Badge({ label, color = COLORS.white, bg = COLORS.brown700, size = 'sm' }: BadgeProps) {
  const sz = size === 'xs' ? 8 : size === 'sm' ? 10 : 12;
  const px = size === 'xs' ? 5 : size === 'sm' ? 8 : 12;
  const py = size === 'xs' ? 2 : size === 'sm' ? 3 : 5;
  return (
    <View style={[bd.wrap, { backgroundColor: bg, paddingHorizontal: px, paddingVertical: py }]}>
      <Text style={[bd.text, { color, fontSize: sz }]}>{label}</Text>
    </View>
  );
}
const bd = StyleSheet.create({
  wrap: { borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  text: { fontWeight: FONT.bold },
});

// ─── Status Badge ─────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  pending:    { bg: '#FEF3C7', fg: '#92400E' },
  preparing:  { bg: '#DBEAFE', fg: '#1E40AF' },
  'on-the-way': { bg: '#D1FAE5', fg: '#065F46' },
  delivered:  { bg: '#ECFDF5', fg: '#059669' },
  completed:  { bg: '#F3F4F6', fg: '#374151' },
  cancelled:  { bg: '#FEE2E2', fg: '#991B1B' },
  scheduled:  { bg: '#EDE9FE', fg: '#5B21B6' },
  active:     { bg: '#D1FAE5', fg: '#065F46' },
  ready:      { bg: '#DCFCE7', fg: '#166534' },
};
export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_COLORS[status] ?? { bg: COLORS.brown200, fg: COLORS.brown700 };
  return (
    <View style={[bd.wrap, { backgroundColor: cfg.bg, paddingHorizontal: 8, paddingVertical: 3 }]}>
      <Text style={[bd.text, { color: cfg.fg, fontSize: 10 }]}>{status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</Text>
    </View>
  );
}

// ─── Dot Divider ─────────────────────────────────────────────────────────────
export function DotDivider() {
  return <Text style={{ color: COLORS.textMuted, fontSize: 11, marginHorizontal: 4 }}>·</Text>;
}

// ─── Empty State ──────────────────────────────────────────────────────────────
import { MaterialCommunityIcons } from '@expo/vector-icons';
export function EmptyState({
  icon, title, subtitle, children,
}: { icon: string; title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <View style={es.wrap}>
      <View style={es.iconWrap}>
        <MaterialCommunityIcons name={icon as any} size={36} color={COLORS.brown300} />
      </View>
      <Text style={es.title}>{title}</Text>
      {subtitle && <Text style={es.sub}>{subtitle}</Text>}
      {children}
    </View>
  );
}
const es = StyleSheet.create({
  wrap:    { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  iconWrap:{ width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.brown100, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  title:   { fontSize: 15, fontWeight: FONT.bold, color: COLORS.textSecond, marginBottom: 6 },
  sub:     { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', lineHeight: 20 },
});

// ─── Card Wrapper ─────────────────────────────────────────────────────────────
export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return (
    <View style={[cd.card, style]}>
      {children}
    </View>
  );
}
const cd = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
});

// ─── Row Meta Item ────────────────────────────────────────────────────────────
export function MetaRow({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[mr.row, style]}>{children}</View>;
}
const mr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});

// ─── Price Text ───────────────────────────────────────────────────────────────
export function PriceText({ value, size = 'md', color }: { value: number; size?: 'sm' | 'md' | 'lg'; color?: string }) {
  const fs = size === 'sm' ? 12 : size === 'md' ? 15 : 22;
  return <Text style={{ fontSize: fs, fontWeight: FONT.bold, color: color ?? COLORS.text }}>₦{value.toLocaleString()}</Text>;
}

// ─── Divider ─────────────────────────────────────────────────────────────────
export function Divider({ style }: { style?: any }) {
  return <View style={[dv.line, style]} />;
}
const dv = StyleSheet.create({
  line: { height: 1, backgroundColor: COLORS.border },
});

// ─── Role Chip ────────────────────────────────────────────────────────────────
export function RoleChip({ label, icon, active, onPress, accent }: {
  label: string; icon: string; active: boolean; onPress: () => void; accent: string;
}) {
  return (
    <View style={[rc.wrap, active && { borderColor: accent, backgroundColor: accent + '10' }]}
      // use TouchableOpacity-like wrapper via Pressable from consumer
    >
      <MaterialCommunityIcons name={icon as any} size={18} color={active ? accent : COLORS.brown400} />
      <Text style={[rc.label, active && { color: accent, fontWeight: FONT.bold }]}>{label}</Text>
    </View>
  );
}
const rc = StyleSheet.create({
  wrap:  { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  label: { fontSize: 12, fontWeight: FONT.medium, color: COLORS.textMuted },
});
