
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  Pattern,
  Rect
} from 'react-native-svg';

const { width: W, height: H } = Dimensions.get('window');

// ─── Custom Premium COLORS ────────────────────────────────────────────────
import { COLORS, FONT, SHADOW } from '../constants/theme';

const pill = Platform.OS === 'ios' ? ({ borderCurve: 'continuous' } as const) : {};

// ─── Background: Organic Culinary Shapes ──────────────────────────────────────
function BackgroundPattern() {
  const opacity = useSharedValue(0);
  const drift1X = useSharedValue(0);
  const drift1Y = useSharedValue(0);
  const drift2X = useSharedValue(0);
  const drift2Y = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 1200 });

    const drift = (val: number, dur: number) =>
      withRepeat(withSequence(
        withTiming(val, { duration: dur, easing: Easing.inOut(Easing.sin) }),
        withTiming(-val, { duration: dur, easing: Easing.inOut(Easing.sin) })
      ), -1, true);

    drift1X.value = drift(20, 6000);
    drift1Y.value = drift(15, 5000);
    drift2X.value = drift(-25, 7000);
    drift2Y.value = drift(10, 5500);

    // Add a slow rotation for organic feel
    rotate.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const rotate = useSharedValue(0);

  const drift1Style = useAnimatedStyle(() => ({
    transform: [{ translateX: drift1X.value }, { translateY: drift1Y.value }, { rotate: `${rotate.value}deg` }],
  }));
  const drift2Style = useAnimatedStyle(() => ({
    transform: [{ translateX: drift2X.value }, { translateY: drift2Y.value }, { rotate: `${-rotate.value}deg` }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <View style={s.bgContainer}>
        {/* Abstract Glow 1 */}
        <Animated.View style={[s.glow, { top: -100, right: -100, backgroundColor: COLORS.primary, opacity: 0.2 }, drift1Style]} />
        {/* Abstract Glow 2 */}
        <Animated.View style={[s.glow, { bottom: 100, left: -100, width: 300, height: 300, backgroundColor: COLORS.accent, opacity: 0.18 }, drift2Style]} />

        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <Pattern id="dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.05)" />
            </Pattern>
          </Defs>
          <Rect width={W} height={H} fill="url(#dots)" />
        </Svg>
      </View>
    </Animated.View>
  );
}

// ─── Dual Hero Component (Compact & Elegant) ──────────────────────────────────────────
function DualHero() {
  const foodY = useSharedValue(20);
  const busY = useSharedValue(20);
  const opacity = useSharedValue(0);

  // Independent pulses for staggered effect
  const pulseFood = useSharedValue(1);
  const pulseBus = useSharedValue(1);
  const shimmer = useSharedValue(0.7);
  const ripple = useSharedValue(0);

  // Staggered back-glow rings (3 per image, different phases)
  const foodRing1 = useSharedValue(0);
  const foodRing2 = useSharedValue(0);
  const foodRing3 = useSharedValue(0);
  const busRing1 = useSharedValue(0);
  const busRing2 = useSharedValue(0);
  const busRing3 = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 800 });
    foodY.value = withSpring(0, { damping: 15 });
    busY.value = withDelay(200, withSpring(0, { damping: 15 }));

    // Expanding ripple animation
    ripple.value = withRepeat(
      withTiming(1, { duration: 2500, easing: Easing.out(Easing.quad) }),
      -1,
      false
    );

    const breathe = (val: any, delay = 0) =>
      withDelay(delay, withRepeat(
        withSequence(
          withTiming(1.25, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      ));

    pulseFood.value = breathe(pulseFood, 0);
    pulseBus.value = breathe(pulseBus, 800);

    // Shimmering light effect
    shimmer.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: 1500 }),
        withTiming(0.6, { duration: 1500 })
      ),
      -1,
      true
    );

    // Back-glow rings — staggered pulse loop (each fires at a different phase)
    const ringLoop = (val: any, delay: number) => {
      val.value = withDelay(delay, withRepeat(
        withTiming(1, { duration: 3000, easing: Easing.out(Easing.quad) }),
        -1,
        false
      ));
    };
    ringLoop(foodRing1, 0);
    ringLoop(foodRing2, 1000);
    ringLoop(foodRing3, 2000);
    ringLoop(busRing1, 400);
    ringLoop(busRing2, 1400);
    ringLoop(busRing3, 2400);
  }, []);

  const foodStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: foodY.value }, { scale: 1.05 }],
  }));

  const busStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: busY.value }, { scale: 0.9 }],
  }));

  const pulseFoodStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1.05 * pulseFood.value }],
    opacity: shimmer.value,
  }));

  const pulseBusStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.9 * pulseBus.value }],
    opacity: shimmer.value * 0.9,
  }));

  const rippleFoodStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1.05 + ripple.value * 1.5 }],
    opacity: interpolate(ripple.value, [0, 0.3, 1], [0, 0.4, 0]),
  }));

  const rippleBusStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.9 + ripple.value * 1.4 }],
    opacity: interpolate(ripple.value, [0, 0.3, 1], [0, 0.4, 0]),
  }));

  // Back-glow ring animated styles
  const fRing1Style = useAnimatedStyle(() => ({
    transform: [{ scale: 1.05 + foodRing1.value * 0.8 }],
    opacity: interpolate(foodRing1.value, [0, 0.2, 1], [0, 0.3, 0]),
  }));
  const fRing2Style = useAnimatedStyle(() => ({
    transform: [{ scale: 1.05 + foodRing2.value * 0.8 }],
    opacity: interpolate(foodRing2.value, [0, 0.2, 1], [0, 0.3, 0]),
  }));
  const fRing3Style = useAnimatedStyle(() => ({
    transform: [{ scale: 1.05 + foodRing3.value * 0.8 }],
    opacity: interpolate(foodRing3.value, [0, 0.2, 1], [0, 0.3, 0]),
  }));
  const bRing1Style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.9 + busRing1.value * 0.8 }],
    opacity: interpolate(busRing1.value, [0, 0.2, 1], [0, 0.3, 0]),
  }));
  const bRing2Style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.9 + busRing2.value * 0.8 }],
    opacity: interpolate(busRing2.value, [0, 0.2, 1], [0, 0.3, 0]),
  }));
  const bRing3Style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.9 + busRing3.value * 0.8 }],
    opacity: interpolate(busRing3.value, [0, 0.2, 1], [0, 0.3, 0]),
  }));

  return (
    <View style={s.heroContainer}>
      <View style={s.heroInner}>


        {/* ── Bus Element (Bottom / Behind) ── */}
        <Animated.View style={[s.busPlacement, busStyle]}>
          {/* Staggered glow rings (behind the image) */}
          <Animated.View style={[s.backRing, bRing1Style, { borderColor: COLORS.accent }]} />
          <Animated.View style={[s.backRing, bRing2Style, { borderColor: COLORS.accent }]} />

          {/* Solid colored back-glow blob */}
          <Animated.View style={[s.glowBlob, pulseBusStyle, { backgroundColor: COLORS.accent }]} />

          {/* Image circle */}
          <Animated.View style={[s.compactCircle, s.noticeableShadow, { shadowColor: COLORS.accent }]}>
            <Image source={require('../assets/images/bus.png')} style={s.compactImage} />
            <View style={[s.compactBadge, { backgroundColor: COLORS.bus }]}>
              <MaterialCommunityIcons name="bus" size={12} color="#FFF" />
            </View>
          </Animated.View>
        </Animated.View>

        {/* ── Food Element (Top / Front) ── */}
        <Animated.View style={[s.foodPlacement, foodStyle]}>
          {/* Staggered glow rings (behind the image) */}
          <Animated.View style={[s.backRing, fRing1Style, { borderColor: COLORS.primary }]} />
          <Animated.View style={[s.backRing, fRing2Style, { borderColor: COLORS.primary }]} />

          {/* Solid colored back-glow blob */}
          <Animated.View style={[s.glowBlob, pulseFoodStyle, { backgroundColor: COLORS.primary }]} />

          {/* Image circle */}
          <Animated.View style={[s.compactCircle, s.noticeableShadow, { shadowColor: COLORS.primary }]}>
            <Image source={require('../assets/images/food.png')} style={s.compactImage} />
            <View style={[s.compactBadge, { backgroundColor: COLORS.food }]}>
              <MaterialCommunityIcons name="food" size={12} color="#FFF" />
            </View>
          </Animated.View>
        </Animated.View>

      </View>
    </View>
  );
}


// ─── Feature Item ─────────────────────────────────────────────────────────────
function FeatureItem({ icon, title, index }: { icon: any, title: string, index: number }) {
  const opacity = useSharedValue(0);
  const x = useSharedValue(-20);

  useEffect(() => {
    opacity.value = withDelay(1000 + index * 150, withTiming(1, { duration: 600 }));
    x.value = withDelay(1000 + index * 150, withSpring(0));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: x.value }],
  }));

  return (
    <Animated.View style={[s.featureItem, animStyle]}>
      <View style={s.featureIconBox}>
        <MaterialCommunityIcons name={icon} size={20} color={COLORS.primary} />
      </View>
      <Text style={s.featureText}>{title}</Text>
    </Animated.View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();


  // Animations for text
  const titleOp = useSharedValue(0);
  const titleY = useSharedValue(30);
  const subOp = useSharedValue(0);
  const ctaOp = useSharedValue(0);

  useEffect(() => {
    titleOp.value = withDelay(400, withTiming(1, { duration: 800 }));
    titleY.value = withDelay(400, withSpring(0));
    subOp.value = withDelay(700, withTiming(1, { duration: 800 }));
    ctaOp.value = withDelay(1200, withTiming(1, { duration: 800 }));

    // Auto-login check
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const userDataStr = await AsyncStorage.getItem('userData');

        if (token && userDataStr) {
          const userData = JSON.parse(userDataStr);
          const role = userData.user?.role || userData.role;

          const routeMap: Record<string, string> = {
            customer: '/(tabs)/',
            passenger: '/(passenger)/buses',
            driver: '/(driver)/routes',
            manager: '/(owner)/dashboard',
            owner: '/(owner)/dashboard',
          };

          if (role && routeMap[role]) {
            router.replace(routeMap[role] as any);
          }
        }
      } catch (err) {
        console.log('Auto-login failed:', err);
      }
    };

    checkAuth();
  }, []);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOp.value,
    transform: [{ translateY: titleY.value }],
  }));

  const subStyle = useAnimatedStyle(() => ({ opacity: subOp.value }));
  const ctaStyle = useAnimatedStyle(() => ({ opacity: ctaOp.value }));

  const onStart = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: '/auth', params: { mode: 'signup' } });
  }, [router]);

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      <BackgroundPattern />

      <View style={[s.container, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>

        {/* Header */}
        <View style={s.header}>
          <View style={s.logoWrap}>
            <Text style={s.logoText}>WINNERSON</Text>
            <Text style={s.logoTextAlt}>NETWORK</Text>
          </View>
          <Pressable
            style={s.authBtn}
            onPress={() => router.push('/auth')}
          >
            <Text style={s.authText}>Sign In</Text>
          </Pressable>
        </View>

        {/* Hero Section */}
        <DualHero />

        {/* Copy Section */}
        <View style={s.copySection}>
          <Animated.Text style={[s.title, titleStyle]}>
            Campus life,{'\n'}<Text style={{ color: COLORS.primary }}>made easy.</Text>
          </Animated.Text>
          <Animated.Text style={[s.subtitle, subStyle]}>
            Order meals or track the campus bus in real-time — exclusively for the David Umahi Federal University of Health Sciences (DUFUHS).
          </Animated.Text>
        </View>

        {/* Features Row */}
        <View style={s.featuresRow}>
          <FeatureItem icon="food-apple" title="School Meals" index={0} />
          <FeatureItem icon="bus-clock" title="Bus Tracker" index={1} />
          <FeatureItem icon="map-marker-radius" title="Live Tracking" index={2} />
        </View>

        {/* CTA Section */}
        <Animated.View style={[s.footer, ctaStyle]}>
          <Pressable
            style={({ pressed }) => [s.ctaBtn, pressed && { transform: [{ scale: 0.98 }], opacity: 0.9 }]}
            onPress={onStart}
          >
            <Text style={s.ctaText}>Get Started</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color={COLORS.white} />
          </Pressable>
          <Text style={s.termsText}>
            Join the winnerson community. <Text style={s.termsLink} onPress={() => router.push('/privacy')}>Privacy Policy</Text>
          </Text>
          <View style={s.poweredByWrap}>
            <Text style={s.poweredByText}>
              powered by <Text style={{ fontWeight: FONT.bold, color: COLORS.text }}>WINNERSON GROUP</Text>
            </Text>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between' },

  bgContainer: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  glow: { position: 'absolute', width: 400, height: 400, borderRadius: 200, opacity: 0.08, filter: 'blur(80px)' },
  heroGlow: {
    position: 'absolute',
    width: W * 0.58,
    height: W * 0.58,
    borderRadius: W * 0.29,
  },
  svgGlow: {
    position: 'absolute',
    top: -W * 0.17,
    left: -W * 0.17,
  },
  backRing: {
    position: 'absolute',
    width: W * 0.46,
    height: W * 0.46,
    borderRadius: W * 0.23,
    borderWidth: 0.8,
    top: 0,
    left: 0,
  },
  glowBlob: {
    position: 'absolute',
    width: W * 0.7,
    height: W * 0.7,
    borderRadius: W * 0.35,
    opacity: 0.03,
    top: -(W * 0.12),
    left: -(W * 0.12),
    filter: 'blur(40px)',
  },
  rippleCircle: {
    position: 'absolute',
    width: W * 0.46,
    height: W * 0.46,
    borderRadius: W * 0.23,
    borderWidth: 1,
    zIndex: -1,
  },
  noticeableShadow: {
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOpacity: 0.8,
        shadowRadius: 20, // Tighter and sharper
        shadowOffset: { width: 0, height: 0 },
      },
      android: {
        elevation: 25,
      },
    }),
  },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logoWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  logoText: { color: COLORS.text, fontSize: 17, fontWeight: FONT.black, letterSpacing: 2 },
  logoTextAlt: { color: COLORS.primary, fontSize: 17, fontWeight: FONT.regular, letterSpacing: 2, marginLeft: 2 },
  authBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  authText: { color: COLORS.text, fontSize: 13, fontWeight: FONT.medium },

  // Hero
  heroContainer: { height: H * 0.28, marginTop: 10, justifyContent: 'center', alignItems: 'center' },
  heroImageWrap: {
    width: W * 0.65,
    height: W * 0.65,
    borderRadius: W * 0.325,
    overflow: 'hidden',
    borderWidth: 6,
    borderColor: COLORS.surface,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 15 },
    }),
  },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.05)' },
  heroBadge: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  heroBadgeText: { color: '#FFF', fontSize: 10, fontWeight: FONT.bold, letterSpacing: 1 },

  priceCard: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 120,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 5 } },
      android: { elevation: 10 },
    }),
  },
  priceLabel: { color: COLORS.textMuted, fontSize: 10, fontWeight: FONT.medium },
  priceValue: { color: COLORS.text, fontSize: 18, fontWeight: FONT.bold, marginVertical: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: COLORS.accent, fontSize: 9, fontWeight: FONT.medium },

  // Compact Hero Styles
  heroInner: { width: W - 48, height: H * 0.28, alignItems: 'center', justifyContent: 'center' },
  compactCircle: {
    width: W * 0.46,
    height: W * 0.46,
    borderRadius: W * 0.23,
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.85)',
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 15, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 10 },
    }),
  },
  foodPlacement: {
    position: 'absolute',
    top: 0,
    left: 20,
    zIndex: 10,
    width: W * 0.46,
    height: W * 0.46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  busPlacement: {
    position: 'absolute',
    bottom: 0,
    right: 20,
    zIndex: 5,
    width: W * 0.46,
    height: W * 0.46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactImage: { width: '100%', height: '100%', borderRadius: W * 0.23 },
  compactBadge: {
    position: 'absolute',
    bottom: 5,
    right: 15,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.surface,
    zIndex: 11,
    ...SHADOW.sm,
  },

  // Copy
  copySection: { marginTop: 20 },
  title: {
    color: COLORS.text,
    fontSize: 34,
    fontFamily: FONT.family.serif,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  subtitle: { color: COLORS.textMuted, fontSize: 14, fontWeight: FONT.regular, lineHeight: 20, marginTop: 8 },



  // Features
  featuresRow: { flexDirection: 'row', gap: 8, marginTop: 15 },
  featureItem: { flex: 1, backgroundColor: COLORS.surface, padding: 10, borderRadius: 15, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.border },
  featureIconBox: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EEF1F4', justifyContent: 'center', alignItems: 'center' },
  featureText: { color: COLORS.text, fontSize: 10, fontWeight: FONT.medium, textAlign: 'center' },

  // Footer
  footer: { gap: 12, marginBottom: 10 },
  ctaBtn: {
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    ...Platform.select({
      ios: { shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 15, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 8 },
    }),
  },
  ctaText: { color: '#FFF', fontSize: 15, fontWeight: FONT.bold },
  termsText: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },
  termsLink: { color: COLORS.text, textDecorationLine: 'underline' },

  poweredByWrap: { marginTop: 4, alignItems: 'center', opacity: 0.6 },
  poweredByText: { color: COLORS.textMuted, fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase' },
});
