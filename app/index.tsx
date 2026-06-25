import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View, Image, Text, Dimensions } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay,
  Easing 
} from 'react-native-reanimated';
import { COLORS, FONT } from '../constants/theme';

const { width } = Dimensions.get('window');

// This serves as the entry point (/) which matches the native splash screen layout
export default function SplashScreen() {
  const router = useRouter();
  const logoScale = useSharedValue(1);
  const logoOpacity = useSharedValue(1);
  const footerOpacity = useSharedValue(1);

  useEffect(() => {
    // Basic entrance
    logoScale.value = withTiming(1, { duration: 1000 });
    logoOpacity.value = withTiming(1, { duration: 800 });
    footerOpacity.value = withDelay(500, withTiming(1, { duration: 800 }));

    const timer = setTimeout(() => {
      router.replace('/welcome');
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const footerStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
    transform: [{ translateY: withTiming(footerOpacity.value === 0 ? 20 : 0, { duration: 1000 }) }]
  }));

  return (
    <View style={s.container}>
      <View style={s.center}>
        <Animated.View style={[s.logoContainer, logoStyle]}>
          <Image 
            source={require('../assets/images/logo.jpg')} 
            style={s.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      <Animated.View style={[s.footer, footerStyle]}>
        <Text style={s.poweredBy}>powered by</Text>
        <Text style={s.groupName}>WINNERSON GROUP</Text>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  logoContainer: {
    width: width * 0.6,
    height: width * 0.6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  footer: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
  },
  poweredBy: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  groupName: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: FONT.bold,
    letterSpacing: 3,
  },
});
