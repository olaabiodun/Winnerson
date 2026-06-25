import { Platform } from 'react-native';

// ─── Winnerson Network Design System ─────────────────────────────────────────
export const COLORS = {
  // Base
  white:       '#FFFFFF',
  background:  '#F5F5F7',
  surfaceAlt:  '#F0F0F2',
  surfaceLight: '#F8F9FA',
  surface:     '#FFFFFF',

  // Brown Scale (Primary palette)
  brown50:       '#FAF7F5',
  brown100:      '#F2EBE6',
  brown200:      '#E5D5C8',
  brown300:      '#C9B29F',
  brown400:      '#A68B77',
  brown500:      '#826A56',
  brown600:      '#635041',
  brown700:      '#46382E',
  brown800:      '#2A221C',

  // Text
  text:        '#1A1A1A',
  textSecond:  '#525252',
  textSub:     '#525252',
  textMuted:   '#8B8B8B',

  // Border
  border:      '#E4E4E4',
  borderLight: '#EEEEEE',
  borderStrong: '#D1D5DB',

  // Shadow
  shadow:      'rgba(0,0,0,0.06)',

  // Neutral Accents (Replacing colored ones)
  primary:      '#3E2F28',   // Deep Brown
  primaryLight: '#F9F7F5',
  secondary:    '#826A56',   // Mid Brown
  accent:       '#2A221C',   // Dark Brown
  
  // Minimal utility colors (keeping for status)
  green:       '#4CAF50',
  red:         '#F44336',
  amber:       '#FF9800',
  star:        '#826A56',   // Brown stars
  food:        '#46382E',   // brown700
  bus:         '#2A221C',   // brown800
  dotFill:     '#E5E7EB',
  ownerAccent: '#3E2F28',
  greenLight:  '#DCFCE7',
  driverAccent: '#3E2F28', // Brown to match app theme
  busAccent:   '#2563EB',
  foodAccent:  '#F59E0B',
  dark:        '#1A1A1A',
  light:       '#FFFFFF',
  borderFocus: '#3E2F28',
};

export const ROLE_COLORS = {
  customer:  COLORS.brown800,
  owner:     COLORS.brown700,
  driver:    COLORS.brown600,
  passenger: COLORS.brown800,
};

export const FONT = {
  family: {
    regular: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    medium:  Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
    bold:    Platform.OS === 'ios' ? 'System' : 'sans-serif-bold',
    serif:   Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  regular: '400' as const,
  medium:  '500' as const,
  semi:    '600' as const,
  bold:    '700' as const,
  black:   '900' as const,
};

export const RADIUS = {
  xs:   6,
  sm:   10,
  md:   14,
  lg:   20,
  xl:   28,
  full: 999,
};

export const SHADOW = {
  sm: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 },
    android: { elevation: 2 },
  }),
  md: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 12 },
    android: { elevation: 4 },
  }),
  lg: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20 },
    android: { elevation: 8 },
  }),
};

export type UserRole = 'customer' | 'owner' | 'driver' | 'passenger';

export const ROLE_CONFIG: Record<UserRole, { label: string; icon: string; accent: string; description: string }> = {
  customer:  { label: 'Food Orderer',      icon: 'food-fork-drink',       accent: ROLE_COLORS.customer,  description: 'Order food from top restaurants' },
  owner:     { label: 'Restaurant Owner',  icon: 'store',                 accent: ROLE_COLORS.owner,     description: 'Manage your restaurant & menu' },
  driver:    { label: 'Bus Driver',        icon: 'bus',                   accent: ROLE_COLORS.driver,    description: 'Post routes & manage passengers' },
  passenger: { label: 'Passenger',         icon: 'seat-passenger',        accent: ROLE_COLORS.passenger, description: 'Find & book bus rides' },
};

// Named export for backward compat
export const Colors = { light: COLORS, dark: COLORS };
