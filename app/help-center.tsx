import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

const FAQS = [
  { q: 'How do I track my order?', a: 'You can track your order in real-time from the "Orders" tab in the customer section.' },
  { q: 'Can I cancel a bus ticket?', a: 'Yes, tickets can be cancelled up to 2 hours before departure. Go to your Passenger Profile to manage tickets.' },
  { q: 'How do I become a partner?', a: 'Switch to the "Owner" role in the App Switcher to register your restaurant.' },
  { q: 'What payment methods are accepted?', a: 'We accept all major credit/debit cards, bank transfers, and Winnerson Wallet.' },
];

export default function HelpCenterScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Help Center</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.searchHero}>
          <Text style={s.heroTitle}>How can we help?</Text>
          <View style={s.searchBar}>
            <MaterialCommunityIcons name="magnify" size={20} color={COLORS.textMuted} />
            <Text style={s.searchPlaceholder}>Search for help...</Text>
          </View>
        </View>

        <View style={s.contactSection}>
          <Text style={s.sectionTitle}>Contact Support</Text>
          <View style={s.contactGrid}>
            <Pressable style={s.contactCard} onPress={() => Linking.openURL('mailto:support@winnerson.com')}>
              <View style={[s.contactIcon, { backgroundColor: COLORS.primaryLight }]}>
                <MaterialCommunityIcons name="email-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={s.contactLabel}>Email Us</Text>
            </Pressable>
            <Pressable style={s.contactCard} onPress={() => Linking.openURL('tel:+234800000000')}>
              <View style={[s.contactIcon, { backgroundColor: '#E0F2F1' }]}>
                <MaterialCommunityIcons name="phone-outline" size={24} color={COLORS.green} />
              </View>
              <Text style={s.contactLabel}>Call Us</Text>
            </Pressable>
            <Pressable style={s.contactCard}>
              <View style={[s.contactIcon, { backgroundColor: '#FFF3E0' }]}>
                <MaterialCommunityIcons name="chat-processing-outline" size={24} color="#F57C00" />
              </View>
              <Text style={s.contactLabel}>Live Chat</Text>
            </Pressable>
          </View>
        </View>

        <View style={s.faqSection}>
          <Text style={s.sectionTitle}>Frequently Asked Questions</Text>
          {FAQS.map((faq, i) => (
            <Animated.View 
              key={i} 
              entering={FadeInDown.delay(200 + i * 100)} 
              style={s.faqItem}
            >
              <Text style={s.faqQ}>{faq.q}</Text>
              <Text style={s.faqA}>{faq.a}</Text>
            </Animated.View>
          ))}
        </View>

        <View style={s.footerInfo}>
          <Text style={s.footerText}>Winnerson Network Support v1.0</Text>
          <Text style={s.footerLink}>Terms of Service • Privacy Policy</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: COLORS.white,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  content: { paddingBottom: 40 },
  searchHero: {
    backgroundColor: COLORS.primary,
    padding: 30,
    paddingTop: 10,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    alignItems: 'center',
  },
  heroTitle: { fontSize: 24, fontWeight: FONT.bold, color: '#fff', marginBottom: 20 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    width: '100%',
    padding: 12,
    borderRadius: 16,
    gap: 10,
  },
  searchPlaceholder: { color: COLORS.textMuted, fontSize: 14 },
  contactSection: { padding: 20, marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 16 },
  contactGrid: { flexDirection: 'row', gap: 12 },
  contactCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  contactIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  contactLabel: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.text },
  faqSection: { padding: 20 },
  faqItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  faqQ: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 8 },
  faqA: { fontSize: 13, color: COLORS.textMuted, lineHeight: 20 },
  footerInfo: { alignItems: 'center', marginTop: 30 },
  footerText: { fontSize: 12, color: COLORS.border, fontWeight: FONT.medium },
  footerLink: { fontSize: 12, color: COLORS.primary, marginTop: 8, fontWeight: FONT.bold },
});
