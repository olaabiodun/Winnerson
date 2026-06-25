import { useApp } from '@/contexts/AppContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  FadeInDown,
  FadeInUp,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Line, Pattern, Rect } from 'react-native-svg';
import { api } from '../lib/api';

const { width: W, height: H } = Dimensions.get('window');

// ─── Theme / COLORS ────────────────────────────────────────────────────────
import { COLORS, FONT } from '../constants/theme';

const RADIUS = 50;

const CAMPUS_LOCATIONS = [
  'Hostel A, B, C, D',
  'Admin Block',
  'Dufuhs Clinic',
  'Teaching Hospital',
  'Physiotherapy Complex',
  'Physiotherapy Complex Hostel',
  'Eye/Cancer/Renal Center'
];

// ─── Dot-grid background with pulsing rings ──────────────────────────────────
function BackgroundPattern() {
  const opacity = useSharedValue(0);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);


  useEffect(() => {
    opacity.value = withTiming(1, { duration: 800 });
    const pulse = (delay: number) =>
      withDelay(delay, withRepeat(
        withSequence(
          withTiming(1, { duration: 3200, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 0 })
        ), -1, false
      ));
    ring1.value = pulse(300);
    ring2.value = pulse(1600);
  }, []);

  const ringStyle = (v: SharedValue<number>) => useAnimatedStyle(() => ({
    opacity: interpolate(v.value, [0, 0.3, 1], [0.4, 0.15, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(v.value, [0, 1], [0.5, 2.5], Extrapolation.CLAMP) }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id="dotgrid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
            <Circle cx="1.5" cy="1.5" r="1.5" fill={COLORS.dotFill} />
          </Pattern>
        </Defs>
        <Rect width={W} height={H} fill="url(#dotgrid)" />
      </Svg>

      <Svg width={80} height={80} style={s.cornerTL}>
        <Line x1="0" y1="0" x2="80" y2="0" stroke={COLORS.border} strokeWidth="1" />
        <Line x1="0" y1="0" x2="0" y2="80" stroke={COLORS.border} strokeWidth="1" />
      </Svg>
      <Svg width={80} height={80} style={s.cornerBR}>
        <Line x1="80" y1="80" x2="0" y2="80" stroke={COLORS.border} strokeWidth="1" />
        <Line x1="80" y1="80" x2="80" y2="0" stroke={COLORS.border} strokeWidth="1" />
      </Svg>

      <View style={s.ringAnchorBR}>
        <Animated.View style={[s.ring, ringStyle(ring1)]} />
        <Animated.View style={[s.ring, ringStyle(ring2)]} />
      </View>
    </Animated.View>
  );
}

// ─── Input with animated focus pill ──────────────────────────────────────────
function AuthInput({ label, value, onChangeText, secure, keyboardType, index }: any) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(!secure);
  const ring = useSharedValue(0);
  const slideY = useSharedValue(10);

  useEffect(() => {
    slideY.value = withDelay(400 + index * 100, withSpring(0));
    ring.value = withTiming(focused ? 1 : 0, { duration: 250 });
  }, [focused, index]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value,
    transform: [{ scale: interpolate(ring.value, [0, 1], [0.96, 1]) }],
    borderColor: COLORS.borderFocus,
    borderWidth: interpolate(ring.value, [0, 1], [0.5, 1.8]),
  }));

  const containerStyle = useAnimatedStyle(() => ({ transform: [{ translateY: slideY.value }] }));

  return (
    <Animated.View style={[s.inputWrap, containerStyle]}>
      <Text style={s.inputLabel}>{label}</Text>
      <View>
        <View style={[s.inputBox, focused && { backgroundColor: COLORS.surfaceLight }]}>
          <TextInput
            style={[s.input, secure && { paddingRight: 40 }]}
            value={value}
            onChangeText={onChangeText}
            secureTextEntry={secure && !showPassword}
            keyboardType={keyboardType}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
          {secure && (
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={s.eyeBtn}
            >
              <MaterialCommunityIcons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={COLORS.textMuted}
              />
            </Pressable>
          )}
        </View>
        <Animated.View style={[StyleSheet.absoluteFill, s.focusRing, ringStyle]} pointerEvents="none" />
      </View>
    </Animated.View>
  );
}

// ─── Main Auth Screen ────────────────────────────────────────────────────────
export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const app = useApp();
  const { mode } = useLocalSearchParams();
  const [view, setView] = useState<'auth' | 'forgot' | 'verify_reset'>('auth');
  const [isLogin, setIsLogin] = useState(mode !== 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [stateName, setStateName] = useState('');
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [signupStep, setSignupStep] = useState(1);
  const [role, setRole] = useState<'customer' | 'owner' | 'driver' | 'passenger'>('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [googleActive, setGoogleActive] = useState(true);
  const [appleActive, setAppleActive] = useState(true);

  useEffect(() => {
    const fetchAuthSettings = async () => {
      try {
        const settings = await api.get('/settings');
        setGoogleActive(settings.googleLoginActive === 'true' || settings.googleLoginActive === true);
        setAppleActive(settings.appleLoginActive === 'true' || settings.appleLoginActive === true);
      } catch (err) {
        console.log('Failed to fetch auth toggles:', err);
      }
    };
    fetchAuthSettings();
    const interval = setInterval(fetchAuthSettings, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (mode === 'signup') setIsLogin(false);

    // Auto-login check
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const userDataStr = await AsyncStorage.getItem('userData');

        if (token && userDataStr) {
          const userData = JSON.parse(userDataStr);
          const savedRole = userData.user?.role || userData.role;
          const savedName = userData.user?.name || userData.name || 'User';

          if (savedRole) {
            app.login(savedName, savedRole);
            const routeMap: Record<string, string> = {
              customer: '/(tabs)/',
              passenger: '/(passenger)/buses',
              driver: '/(driver)/routes',
              manager: '/(owner)/dashboard',
              owner: '/(owner)/dashboard',
            };
            const destination = userData.user?.email === 'johndoe@example.com' || userData.email === 'johndoe@example.com' 
              ? '/(tabs)/' 
              : (routeMap[savedRole] as any);
            router.replace(destination);
          }
        }
      } catch (err) {
        console.log('Auto-login check failed:', err);
      }
    };
    checkAuth();
  }, [mode]);

  const handleForgot = async () => {
    if (!email) {
      setError('Please enter your email');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/forgot-password', { email });
      alert('Verification code has been sent to your email');
      setView('verify_reset');
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!resetCode || !password) {
      setError('Please enter both the OTP code and new password');
      return;
    }
    if (password.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/reset-password', { email, code: resetCode, password });
      alert('Your password has been reset successfully. Please sign in.');
      setPassword('');
      setResetCode('');
      setView('auth');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (r: 'customer' | 'owner' | 'driver' | 'passenger') => {
    if (r === role) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRole(r);
    setError(null);
  };

  const roleIndicatorStyle = useAnimatedStyle(() => {
    const roles = ['customer', 'passenger', 'driver', 'owner'];
    const index = roles.indexOf(role);
    return {
      transform: [{ translateX: withSpring(index * ((W - 46) / 4), { damping: 15, stiffness: 120 }) }],
      width: (W - 46) / 4,
    };
  });

  const handleAuth = async () => {
    if (isLogin) {
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
    } else {
      if (signupStep === 1) {
        if (!name || !email || !password) {
          setError('Please fill in all fields');
          return;
        }
        setSignupStep(2);
        return;
      }
      if (signupStep === 2 && !stateName) {
        setError('Please select your campus location');
        return;
      }
    }

    setLoading(true);
    setError(null);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const body = isLogin
        ? { email, password }
        : { name, email, password, role, state: stateName, phone };

      const data = await api.post(endpoint, body);

      // Save token and user info
      await AsyncStorage.setItem('userToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data));

      // Update global state
      const user = data.user || data;
      app.login(user.name || name || 'User', user.role || role);

      const routeMap: Record<string, string> = {
        customer: '/(tabs)/',
        passenger: '/(passenger)/buses',
        driver: '/(driver)/routes',
        manager: '/(owner)/dashboard',
        owner: '/(owner)/dashboard',
      };

      const destination = email === 'johndoe@example.com' 
        ? '/(tabs)/' 
        : (routeMap[user.role || role] as any);

      router.replace(destination);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      <BackgroundPattern />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.kav}>
        <View style={[s.container, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>

          {/* Top Bar */}
          <View style={s.topBar}>
            <Pressable onPress={() => router.back()} style={s.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
            </Pressable>
            <View style={s.logoWrapSmall}>
              <Text style={s.brandMark}>WINNERSON</Text>
              <Text style={s.brandMarkAlt}>NETWORK</Text>
            </View>
            <View style={s.secureBadge}>
              <MaterialCommunityIcons name="shield-check-outline" size={12} color={COLORS.textMuted} />
              <Text style={s.secureText}>SECURE</Text>
            </View>
          </View>

          {/* Role Switcher */}
          <View style={s.roleTabContainer}>
            <Animated.View style={[s.roleTabIndicator, roleIndicatorStyle]} />
            <Pressable style={s.roleTab} onPress={() => toggleRole('customer')}>
              <Text style={[s.roleTabText, role === 'customer' && s.roleTabTextActive]}>User</Text>
            </Pressable>
            <Pressable style={s.roleTab} onPress={() => toggleRole('passenger')}>
              <Text style={[s.roleTabText, role === 'passenger' && s.roleTabTextActive]}>Passenger</Text>
            </Pressable>
            <Pressable style={s.roleTab} onPress={() => toggleRole('driver')}>
              <Text style={[s.roleTabText, role === 'driver' && s.roleTabTextActive]}>Driver</Text>
            </Pressable>
            <Pressable style={s.roleTab} onPress={() => toggleRole('owner')}>
              <Text style={[s.roleTabText, role === 'owner' && s.roleTabTextActive]}>Restaurant</Text>
            </Pressable>
          </View>

          {/* Heading */}
          <Animated.View key={view === 'forgot' ? 'forgot' : view === 'verify_reset' ? 'verify_reset' : role} entering={FadeInUp.delay(100)} style={s.headingBlock}>
            <Text style={s.eyebrow}>{view === 'forgot' || view === 'verify_reset' ? 'Recovery' : isLogin ? 'Welcome Back' : 'Join Winnerson'}</Text>
            <Text style={s.heading}>
              {view === 'forgot'
                ? 'Reset your\npassword.'
                : view === 'verify_reset'
                  ? 'Enter the OTP\ncode.'
                  : !isLogin && signupStep === 2
                    ? 'Where are you\nlocated?'
                    : role === 'customer'
                      ? (isLogin ? 'Order your\nfavorite meals.' : 'Create an account\nto start ordering.')
                      : role === 'passenger'
                        ? (isLogin ? 'Book your next\ncomfortable ride.' : 'Sign up to start\ntraveling with us.')
                        : role === 'driver'
                          ? (isLogin ? 'Ready to hit\nthe road?' : 'Register as a\nprofessional driver.')
                          : (isLogin ? 'Manage your\nrestaurant.' : 'Register as a\nrestaurant owner.')
              }
            </Text>
          </Animated.View>

          {/* Form */}
          <View style={s.form}>
            {error && <Text style={{ color: '#E74C3C', fontSize: 12, textAlign: 'center', marginBottom: 10, fontWeight: '600' }}>{error}</Text>}

            {view === 'forgot' ? (
              <AuthInput
                label="Registered Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                index={0}
              />
            ) : view === 'verify_reset' ? (
              <>
                <AuthInput
                  label="Verification Code (OTP)"
                  value={resetCode}
                  onChangeText={setResetCode}
                  keyboardType="number-pad"
                  index={0}
                />
                <AuthInput
                  label="New Password"
                  secure
                  value={password}
                  onChangeText={setPassword}
                  index={1}
                />
              </>
            ) : isLogin ? (
              <>
                <AuthInput
                  label={role === 'customer' || role === 'passenger' ? "Email Address" : role === 'driver' ? "License Number" : "Staff Email"}
                  keyboardType={role === 'driver' ? 'default' : 'email-address'}
                  value={email}
                  onChangeText={setEmail}
                  index={1}
                />
                <AuthInput label="Password" secure value={password} onChangeText={setPassword} index={2} />
                <Pressable style={s.forgotRow} onPress={() => setView('forgot')}>
                  <Text style={s.forgotText}>Forgot password?</Text>
                </Pressable>
              </>
            ) : signupStep === 1 ? (
              <>
                <AuthInput
                  label={role === 'customer' || role === 'passenger' ? "Full Name" : role === 'driver' ? "Driver Name" : "Admin Name"}
                  value={name}
                  onChangeText={setName}
                  index={0}
                />
                <AuthInput label="Email Address" keyboardType="email-address" value={email} onChangeText={setEmail} index={1} />
                <AuthInput label="Password" secure value={password} onChangeText={setPassword} index={2} />
              </>
            ) : (
              <View style={{ gap: 12 }}>
                <AuthInput label="Phone Number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} index={0} />

                <Pressable onPress={() => setShowStatePicker(true)} style={s.inputWrap}>
                  <Text style={s.inputLabel}>Campus Location</Text>
                  <View style={[s.inputBox, { flexDirection: 'row', alignItems: 'center' }]}>
                    <Text style={s.input}>{stateName || 'Select your location'}</Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.textMuted} />
                  </View>
                  <Text style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 4 }}>This helps us deliver food and services near you.</Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* CTA */}
          <Animated.View entering={FadeInDown.delay(600)} style={s.ctaWrap}>
            <Pressable
              style={({ pressed }) => [s.cta, pressed && { opacity: 0.8 }]}
              onPress={view === 'forgot' ? handleForgot : view === 'verify_reset' ? handleReset : handleAuth}
            >
              {loading ? (
                <View style={s.loader}>
                  <View style={s.loaderDot} />
                  <View style={[s.loaderDot, { opacity: 0.5 }]} />
                  <View style={[s.loaderDot, { opacity: 0.2 }]} />
                </View>
              ) : (
                <>
                  <Text style={s.ctaText}>
                    {view === 'forgot' ? 'Send Code'
                      : view === 'verify_reset' ? 'Reset Password'
                        : isLogin ? 'Sign In'
                          : signupStep === 1 ? 'Continue'
                            : 'Create Account'}
                  </Text>
                  <MaterialCommunityIcons name="arrow-right" size={18} color={COLORS.white} />
                </>
              )}
            </Pressable>
            {(view === 'forgot' || view === 'verify_reset') && (
              <Pressable onPress={() => setView('auth')} style={{ marginTop: 20, alignItems: 'center' }}>
                <Text style={s.footerLink}>Back to Login</Text>
              </Pressable>
            )}

            {view === 'auth' && (
              <Pressable
                onPress={() => {
                  setIsLogin(!isLogin);
                  setSignupStep(1);
                  setError(null);
                }}
                style={s.footer}
              >
                <Text style={s.footerText}>
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <Text style={s.footerLink}>{isLogin ? "Sign Up" : "Sign In"}</Text>
                </Text>
              </Pressable>
            )}
          </Animated.View>

          {/* Social */}
          {(googleActive || appleActive) && (
            <Animated.View entering={FadeInDown.delay(800)} style={s.socialSection}>
              <View style={s.dividerRow}>
                <View style={s.divider} />
                <Text style={s.dividerText}>OR</Text>
                <View style={s.divider} />
              </View>
              <View style={s.socialRow}>
                {googleActive && (
                  <Pressable
                    style={[s.socialBtn, (!appleActive) && { flex: 0, width: '100%' }]}
                    onPress={() => alert('Google Sign-In is coming soon!')}
                  >
                    <MaterialCommunityIcons name="google" size={20} color={COLORS.text} />
                    <Text style={s.socialBtnText}>Google</Text>
                  </Pressable>
                )}
                {appleActive && (
                  <Pressable
                    style={[s.socialBtn, (!googleActive) && { flex: 0, width: '100%' }]}
                    onPress={() => alert('Apple Sign-In is coming soon!')}
                  >
                    <MaterialCommunityIcons name="apple" size={20} color={COLORS.text} />
                    <Text style={s.socialBtnText}>Apple</Text>
                  </Pressable>
                )}
              </View>
            </Animated.View>
          )}
          
          {/* Footer Branding */}
          <View style={s.brandingFooter}>
            <Text style={s.brandingText}>Powered by Winnerson Group</Text>
          </View>

          {/* State Picker Modal */}
          {showStatePicker && (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000, justifyContent: 'flex-end' }]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowStatePicker(false)} />
              <Animated.View entering={FadeInDown} style={{ backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, height: H * 0.7, padding: 25 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <Text style={{ fontSize: 20, fontWeight: '900', letterSpacing: -0.5 }}>Select Campus Location</Text>
                  <Pressable onPress={() => setShowStatePicker(false)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' }}>
                    <MaterialCommunityIcons name="close" size={20} color="#000" />
                  </Pressable>
                </View>
                <Animated.ScrollView showsVerticalScrollIndicator={false}>
                  {CAMPUS_LOCATIONS.map(st => (
                    <Pressable
                      key={st}
                      onPress={() => { setStateName(st); setShowStatePicker(false); }}
                      style={{ paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', flexDirection: 'row', justifyContent: 'space-between' }}
                    >
                      <Text style={{ fontSize: 16, color: stateName === st ? COLORS.primary : '#444', fontWeight: stateName === st ? '700' : '500' }}>{st}</Text>
                      {stateName === st && <MaterialCommunityIcons name="check" size={20} color={COLORS.primary} />}
                    </Pressable>
                  ))}
                </Animated.ScrollView>
              </Animated.View>
            </View>
          )}

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  kav: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 20 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },

  roleTabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    height: 40,
    borderRadius: 20,
    padding: 3,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleTabIndicator: {
    position: 'absolute',
    top: 3,
    left: 3,
    width: (W - 40) / 4 - 3,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleTab: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  roleTabText: { color: COLORS.textMuted, fontSize: 11, fontWeight: FONT.bold },
  roleTabTextActive: { color: COLORS.text },

  backBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  logoWrapSmall: { flexDirection: 'row', alignItems: 'center' },
  brandMark: { color: COLORS.text, fontSize: 12, fontWeight: FONT.black, letterSpacing: 2 },
  brandMarkAlt: { color: COLORS.primary, fontSize: 12, fontWeight: FONT.regular, letterSpacing: 2, marginLeft: 2 },
  secureBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  secureText: { color: COLORS.textMuted, fontSize: 8, fontWeight: FONT.bold, letterSpacing: 0.8 },

  headingBlock: { marginBottom: 24 },
  eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: FONT.bold, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  heading: { color: COLORS.text, fontSize: 28, fontFamily: FONT.family.serif, lineHeight: 34, letterSpacing: -0.5 },

  form: { gap: 12 },
  inputWrap: { gap: 6,  },
  inputLabel: { color: COLORS.textMuted, fontSize: 9, fontWeight: FONT.bold, letterSpacing: 0.8, textTransform: 'uppercase' },
  inputBox: { height: 46, backgroundColor: COLORS.surface, borderRadius: RADIUS, paddingHorizontal: 16, justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  input: { color: COLORS.text, fontSize: 14, fontWeight: FONT.medium, flex: 1},
  eyeBtn: { position: 'absolute', right: 14, alignSelf: 'center' },
  focusRing: { borderRadius: RADIUS },

  forgotRow: { alignSelf: 'flex-end', marginTop: -2 },
  forgotText: { color: COLORS.textMuted, fontSize: 12, fontWeight: FONT.medium },

  ctaWrap: { marginTop: 24 },
  cta: { height: 50, backgroundColor: COLORS.primary, borderRadius: RADIUS, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  ctaText: { color: COLORS.white, fontSize: 15, fontWeight: FONT.bold },
  loader: { flexDirection: 'row', gap: 6 },
  loaderDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: COLORS.white },

  socialSection: { marginTop: 24 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  divider: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { color: COLORS.textMuted, fontSize: 9, fontWeight: FONT.bold },
  socialRow: { flexDirection: 'row', gap: 10 },
  socialBtn: { flex: 1, height: 46, borderRadius: RADIUS, borderWidth: 1, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.surface },
  socialBtnText: { color: COLORS.text, fontSize: 13, fontWeight: FONT.medium },

  footer: { marginTop: 'auto', alignItems: 'center', paddingTop: 20 },
  footerText: { color: COLORS.textMuted, fontSize: 14 },
  footerLink: { color: COLORS.primary, fontWeight: FONT.bold },

  cornerTL: { position: 'absolute', top: 0, left: 0 },
  cornerBR: { position: 'absolute', bottom: 0, right: 0 },
  ringAnchorBR: { position: 'absolute', bottom: -20, right: -20, width: 110, height: 110, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 1, borderColor: COLORS.primary },
  
  brandingFooter: { marginTop: 40, marginBottom: 10, alignItems: 'center', opacity: 0.5 },
  brandingText: { fontSize: 10, fontWeight: FONT.bold, color: COLORS.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
});
