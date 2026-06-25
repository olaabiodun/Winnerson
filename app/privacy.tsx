import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, SHADOW } from '@/constants/theme';

export default function PrivacyPolicyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const sections = [
    {
      title: 'Information We Collect',
      content: 'We collect information you provide directly to us, such as when you create or modify your account, request services, contact customer support, or otherwise communicate with us. This information may include: name, email, phone number, postal address, profile picture, payment method, items ordered (for food delivery), and travel details (for bus bookings).',
    },
    {
      title: 'How We Use Your Information',
      content: 'We use the information we collect to provide, maintain, and improve our services, such as to facilitate payments, send receipts, provide products and services you request, develop new features, provide customer support, and send administrative messages.',
    },
    {
      title: 'Sharing of Information',
      content: 'We may share the information we collect about you as described in this policy or at the time of collection or sharing, including with: Restaurants to fulfill your food orders, Bus Drivers to facilitate your travel bookings, and third-party service providers who perform services on our behalf.',
    },
    {
      title: 'Security',
      content: 'We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction.',
    },
  ];

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.scrollContent, { paddingBottom: insets.bottom + 40 }]}
      >
        <View style={s.lastUpdatedBox}>
          <Text style={s.lastUpdatedText}>Last Updated: May 2026</Text>
        </View>

        <Text style={s.introText}>
          At Winnerson Network, we take your privacy seriously. This policy describes how we collect, use, and share your personal information.
        </Text>

        {sections.map((section, idx) => (
          <View key={idx} style={s.section}>
            <Text style={s.sectionTitle}>{section.title}</Text>
            <Text style={s.sectionContent}>{section.content}</Text>
          </View>
        ))}

        <View style={s.footer}>
          <Text style={s.footerText}>
            If you have any questions about this Privacy Policy, please contact us at support@winnersonnetwork.com
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOW.sm,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  
  scrollContent: { padding: 20 },
  lastUpdatedBox: { 
    backgroundColor: COLORS.primaryLight, 
    alignSelf: 'flex-start', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 8,
    marginBottom: 20,
  },
  lastUpdatedText: { fontSize: 11, fontWeight: FONT.bold, color: COLORS.primary, letterSpacing: 0.5 },
  
  introText: { fontSize: 15, lineHeight: 22, color: COLORS.text, marginBottom: 30, opacity: 0.8 },
  
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: FONT.black, color: COLORS.text, marginBottom: 12, letterSpacing: -0.3 },
  sectionContent: { fontSize: 14, lineHeight: 22, color: COLORS.textSecond, textAlign: 'justify' },
  
  footer: { marginTop: 20, paddingTop: 30, borderTopWidth: 1, borderTopColor: COLORS.border },
  footerText: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', fontStyle: 'italic' },
});
