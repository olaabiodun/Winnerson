import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW, RADIUS } from '@/constants/theme';
import Animated, { FadeIn, FadeInDown, SlideInDown, SlideOutDown } from 'react-native-reanimated';

export default function PaymentMethodsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, addPaymentMethod, removePaymentMethod, updatePaymentMethod } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [brand, setBrand] = useState('Visa');

  const openAdd = () => {
    setEditingId(null);
    setCardNumber('');
    setBrand('Visa');
    setModalVisible(true);
  };

  const openEdit = (card: any) => {
    setEditingId(card.id);
    setCardNumber(`•••• •••• •••• ${card.last4}`);
    setBrand(card.brand);
    setModalVisible(true);
  };

  const handleSave = () => {
    const last4 = cardNumber.slice(-4);
    if (last4.length < 4 || isNaN(parseInt(last4))) {
      Alert.alert('Invalid Card', 'Please enter a valid card ending.');
      return;
    }

    if (editingId) {
      updatePaymentMethod(editingId, { last4, brand });
    } else {
      addPaymentMethod({ last4, brand });
    }
    setModalVisible(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Card', 'Are you sure you want to remove this payment method?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removePaymentMethod(id) }
    ]);
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Payment Methods</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        <Text style={s.sectionTitle}>Saved Cards</Text>
        
        {(user?.paymentMethods || []).length === 0 ? (
          <View style={s.emptyBox}>
            <MaterialCommunityIcons name="credit-card-off-outline" size={48} color={COLORS.border} />
            <Text style={s.emptyText}>No cards added yet</Text>
          </View>
        ) : (
          (user?.paymentMethods || []).map((card, i) => (
            <Animated.View 
              key={card.id} 
              entering={FadeInDown.delay(i * 100)} 
              style={s.cardItem}
            >
              <View style={[s.cardIcon, { backgroundColor: card.brand === 'Visa' ? '#1A1F71' : '#EB001B' }]}>
                <MaterialCommunityIcons name="credit-card-outline" size={24} color="#fff" />
              </View>
              <View style={s.cardInfo}>
                <Text style={s.cardBrand}>{card.brand} •••• {card.last4}</Text>
                <Text style={s.cardExp}>Expires 12/26</Text>
              </View>
              <View style={s.cardActions}>
                <Pressable onPress={() => openEdit(card)} style={s.actionBtn}>
                  <MaterialCommunityIcons name="pencil-outline" size={18} color={COLORS.primary} />
                </Pressable>
                <Pressable onPress={() => handleDelete(card.id)} style={s.actionBtn}>
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={COLORS.red} />
                </Pressable>
              </View>
            </Animated.View>
          ))
        )}

        <Pressable style={s.addBtn} onPress={openAdd}>
          <View style={s.addIcon}>
            <MaterialCommunityIcons name="plus" size={24} color={COLORS.primary} />
          </View>
          <Text style={s.addBtnText}>Add New Card</Text>
        </Pressable>

        <View style={s.secureBox}>
          <MaterialCommunityIcons name="shield-lock-outline" size={20} color={COLORS.green} />
          <Text style={s.secureText}>Your payment data is encrypted and secure. We never share your full card details.</Text>
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="none">
        <View style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalVisible(false)} />
          <Animated.View 
            entering={SlideInDown} 
            exiting={SlideOutDown}
            style={[s.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
          >
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>{editingId ? 'Edit Card' : 'Add New Card'}</Text>
            
            <View style={s.form}>
              <View style={s.inputGroup}>
                <Text style={s.label}>Card Number</Text>
                <View style={s.inputWrapper}>
                  <TextInput 
                    style={s.input}
                    value={cardNumber}
                    onChangeText={setCardNumber}
                    placeholder="4242 4242 4242 4242"
                    keyboardType="numeric"
                    maxLength={19}
                  />
                  <MaterialCommunityIcons 
                    name="credit-card-chip-outline" 
                    size={24} color={COLORS.text} 
                  />
                </View>
              </View>

              <View style={s.row}>
                <View style={[s.inputGroup, { flex: 1 }]}>
                  <Text style={s.label}>Expiry</Text>
                  <View style={s.inputWrapper}><TextInput style={s.input} placeholder="MM/YY" /></View>
                </View>
                <View style={[s.inputGroup, { flex: 1, marginLeft: 16 }]}>
                  <Text style={s.label}>CVV</Text>
                  <View style={s.inputWrapper}><TextInput style={s.input} placeholder="***" secureTextEntry /></View>
                </View>
              </View>

              <View style={s.brandSelector}>
                {['Visa', 'MasterCard'].map(b => (
                  <Pressable 
                    key={b} 
                    style={[s.brandItem, brand === b && s.brandItemActive]}
                    onPress={() => setBrand(b)}
                  >
                    <Text style={[s.brandText, brand === b && s.brandTextActive]}>{b}</Text>
                  </Pressable>
                ))}
              </View>

              <Pressable style={s.saveBtn} onPress={handleSave}>
                <Text style={s.saveBtnText}>{editingId ? 'Save Changes' : 'Add Card'}</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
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
  content: { padding: 20 },
  sectionTitle: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.textMuted, marginBottom: 16, textTransform: 'uppercase' },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  cardIcon: { width: 48, height: 32, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1, marginLeft: 16 },
  cardBrand: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  cardExp: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.brown50, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { alignItems: 'center', padding: 40, backgroundColor: COLORS.white, borderRadius: 24, marginBottom: 20, borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.border },
  emptyText: { marginTop: 12, color: COLORS.textMuted, fontSize: 14 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  addIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center' },
  addBtnText: { marginLeft: 16, fontSize: 15, fontWeight: FONT.bold, color: COLORS.primary },
  secureBox: { flexDirection: 'row', backgroundColor: '#E1F5FE', padding: 16, borderRadius: 16, marginTop: 40, gap: 12, alignItems: 'center' },
  secureText: { flex: 1, fontSize: 12, color: '#0288D1', lineHeight: 18 },
  
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24 },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 24 },
  form: { gap: 16 },
  label: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text, marginBottom: 8 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brown50, borderRadius: 16, paddingHorizontal: 16, height: 56 },
  input: { flex: 1, fontSize: 16, color: COLORS.text },
  row: { flexDirection: 'row' },
  brandSelector: { flexDirection: 'row', gap: 12, marginTop: 10 },
  brandItem: { flex: 1, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  brandItemActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  brandText: { fontWeight: FONT.bold, color: COLORS.text },
  brandTextActive: { color: '#fff' },
  saveBtn: { backgroundColor: COLORS.primary, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
});
