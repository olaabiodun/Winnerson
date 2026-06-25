import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  Platform,
  Modal,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { COLORS, FONT, SHADOW } from '../constants/theme';
import { useApp } from '../contexts/AppContext';

const { width: W, height: H } = Dimensions.get('window');

const CAMPUS_LOCATIONS = [
  'Hostel A, B, C, D',
  'Admin Block',
  'Dufuhs Clinic',
  'Teaching Hospital',
  'Physiotherapy Complex',
  'Physiotherapy Complex Hostel',
  'Eye/Cancer/Renal Center'
];

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, cartTotal, updateAddress, placeOrder, cart, updateUser, settings } = useApp();
  
  const [method, setMethod] = useState('paystack');
  const [addressModal, setAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const [newPhone, setNewPhone] = useState(user.phone || '');
  const [selectedState, setSelectedState] = useState('Hostel A, B, C, D');
  const [showStatePicker, setShowStatePicker] = useState(false);

  // Paystack Integration States
  const [showPaystackModal, setShowPaystackModal] = useState(false);
  const [paystackUrl, setPaystackUrl] = useState('');
  const [paystackRef, setPaystackRef] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);

  const deliveryFee = 500;
  const platformFee = Math.round(cartTotal * 0.1);
  const totalAmount = cartTotal + deliveryFee + platformFee;

  const [isProcessing, setIsProcessing] = useState(false);

  const handlePlaceOrder = async () => {
    if (!user.address) {
      Alert.alert('Error', 'Please set your delivery address first');
      return;
    }
    if (cart.length === 0) {
      Alert.alert('Error', 'Your cart is empty');
      return;
    }

    setIsProcessing(true);


    // Paystack Payment Integration
    if (method === 'paystack') {
      const paystackSecretKey = settings?.paystackSecretKey || '';
      if (!paystackSecretKey) {
        Alert.alert(
          'Payment Gateway Config Error',
          'Paystack credentials are not configured. Please contact administration.'
        );
        setIsProcessing(false);
        return;
      }

      try {
        const response = await fetch('https://api.paystack.co/transaction/initialize', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${paystackSecretKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: user.email || 'customer@winnerson.com',
            amount: totalAmount * 100, // Paystack amount is in kobo
            callback_url: 'https://standard.paystack.co/close', // Success redirect trigger
            metadata: {
              custom_fields: [
                {
                  display_name: "Customer Name",
                  variable_name: "customer_name",
                  value: user.name || "Customer"
                },
                {
                  display_name: "Delivery Address",
                  variable_name: "delivery_address",
                  value: user.address
                }
              ]
            }
          })
        });

        const resData = await response.json();

        if (resData.status && resData.data?.authorization_url) {
          setIsProcessing(false);
          setPaystackUrl(resData.data.authorization_url);
          setPaystackRef(resData.data.reference);
          setShowPaystackModal(true);
        } else {
          setIsProcessing(false);
          Alert.alert('Payment Error', resData.message || 'Could not initialize payment with Paystack.');
        }
      } catch (err) {
        setIsProcessing(false);
        Alert.alert('Connection Error', 'Failed to connect to Paystack payment server.');
      }
      return;
    }

    setIsProcessing(false);
  };

  const handlePaystackSuccess = async () => {
    setIsProcessing(true);
    try {
      // 1. Save order in Database / State
      await placeOrder(user.address);

      // 2. Set receipt details for the success screen
      setPaymentDetails({
        method: 'Paystack (Card/Transfer/USSD)',
        reference: paystackRef,
        amount: totalAmount
      });

      // 3. Display order success screen
      setIsProcessing(false);
      setOrderSuccess(true);
    } catch (err) {
      setIsProcessing(false);
      Alert.alert('System Error', 'Payment was successful, but we failed to record your order. Please contact support with Ref: ' + paystackRef);
    }
  };

  const handlePaystackNavigationStateChange = (navState: any) => {
    // Intercept Paystack success redirect
    if (
      navState.url.includes('close') || 
      navState.url.includes('standard.paystack.co/close') || 
      navState.url.includes('paystack.com/close') ||
      navState.url.includes('status=success') ||
      navState.url.includes('trxref=')
    ) {
      setShowPaystackModal(false);
      handlePaystackSuccess();
    } else if (navState.url.includes('cancel') || navState.url.includes('status=failed')) {
      setShowPaystackModal(false);
      Alert.alert('Payment Cancelled', 'Your checkout session was closed.');
    }
  };

  const handleOpenAddress = () => {
    const current = user.address || '';
    setNewAddress(current.split(',')[0].trim());
    setAddressModal(true);
  };

  const handleSaveAddress = () => {
    if (!newAddress.trim() || !newPhone.trim()) {
      Alert.alert('Error', 'Please fill in both address and phone number');
      return;
    }
    const fullAddress = `${newAddress}, ${selectedState}, Nigeria`;
    updateAddress(fullAddress);
    updateUser({ phone: newPhone });
    setAddressModal(false);
  };

  // PREMIUM ORDER SUCCESS SCREEN LAYOUT
  if (orderSuccess) {
    return (
      <View style={s.successRoot}>
        <StatusBar style="dark" />
        <View style={s.successContainer}>
          
          {/* Pulsing check badge */}
          <Animated.View 
            entering={FadeInDown.duration(600).springify()}
            style={s.successBadgeBox}
          >
            <View style={s.successPulseCircle}>
              <MaterialCommunityIcons name="check-decagram" size={96} color="#2ECC71" />
            </View>
          </Animated.View>

          {/* Titles */}
          <Animated.Text 
            entering={FadeInDown.delay(200).duration(600)}
            style={s.successHeading}
          >
            Payment Successful!
          </Animated.Text>
          <Animated.Text 
            entering={FadeInDown.delay(300).duration(600)}
            style={s.successSubtitle}
          >
            Your order has been confirmed and placed with the restaurant.
          </Animated.Text>

          {/* Receipt Card */}
          <Animated.View 
            entering={FadeInDown.delay(400).duration(600)}
            style={s.receiptCard}
          >
            <View style={s.receiptRow}>
              <Text style={s.receiptLabel}>Transaction Ref</Text>
              <Text style={s.receiptVal} numberOfLines={1} ellipsizeMode="middle">{paymentDetails?.reference}</Text>
            </View>
            <View style={s.receiptDivider} />
            
            <View style={s.receiptRow}>
              <Text style={s.receiptLabel}>Payment Method</Text>
              <Text style={s.receiptVal}>{paymentDetails?.method}</Text>
            </View>
            <View style={s.receiptDivider} />
            
            <View style={s.receiptRow}>
              <Text style={s.receiptLabel}>Total Paid</Text>
              <Text style={[s.receiptVal, { color: COLORS.primary, fontWeight: '800' }]}>₦{paymentDetails?.amount?.toLocaleString()}</Text>
            </View>
            <View style={s.receiptDivider} />
            
            <View style={s.receiptRow}>
              <Text style={s.receiptLabel}>Delivery Address</Text>
              <Text style={[s.receiptVal, { flex: 1, textAlign: 'right' }]} numberOfLines={2}>{user.address}</Text>
            </View>
          </Animated.View>

          {/* Estimation Time Box */}
          <Animated.View 
            entering={FadeInDown.delay(500).duration(600)}
            style={s.estTimeCard}
          >
            <MaterialCommunityIcons name="clock-fast" size={26} color={COLORS.primary} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={s.estTitle}>Estimated Delivery Time</Text>
              <Text style={s.estValue}>25 - 35 Minutes</Text>
            </View>
          </Animated.View>

          {/* Actions */}
          <Animated.View 
            entering={FadeInDown.delay(600).duration(600)}
            style={s.successButtonsWrap}
          >
            <Pressable 
              style={s.successTrackBtn}
              onPress={() => router.replace('/(tabs)/orders' as any)}
            >
              <Text style={s.successTrackText}>Track Your Order</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
            </Pressable>
            
            <Pressable 
              style={s.successHomeBtn}
              onPress={() => router.replace('/(tabs)/' as any)}
            >
              <Text style={s.successHomeText}>Back to Homepage</Text>
            </Pressable>
          </Animated.View>

        </View>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
        {/* Delivery Address */}
        <Animated.View entering={FadeInUp.delay(100)} style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Delivery To</Text>
            <Pressable onPress={handleOpenAddress}>
              <Text style={s.editLink}>Change</Text>
            </Pressable>
          </View>
          <View style={s.card}>
            <View style={s.addressRow}>
              <View style={s.iconBox}>
                <MaterialCommunityIcons name="map-marker" size={22} color={COLORS.primary} />
              </View>
              <View style={s.addressContent}>
                <Text style={s.addressText}>{user.address || 'Set your delivery address'}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Payment Method */}
        <Animated.View entering={FadeInUp.delay(200)} style={s.section}>
          <Text style={s.sectionTitle}>Payment Method</Text>
          <View style={s.card}>
            {/* Paystack Integration */}
            <Pressable style={s.payRow} onPress={() => setMethod('paystack')}>
              <MaterialCommunityIcons name="wallet-outline" size={24} color={COLORS.textSecond} />
              <Text style={s.payText}>Paystack (Card, Transfer, USSD)</Text>
              <View style={[s.radio, method === 'paystack' && s.radioActive]}>
                {method === 'paystack' && <View style={s.radioInner} />}
              </View>
            </Pressable>

          </View>
        </Animated.View>

        {/* Summary */}
        <Animated.View entering={FadeInUp.delay(400)} style={s.section}>
          <Text style={s.sectionTitle}>Order Summary</Text>
          <View style={s.card}>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Subtotal</Text>
              <Text style={s.summaryVal}>₦{cartTotal.toLocaleString()}</Text>
            </View>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Delivery Fee</Text>
              <Text style={s.summaryVal}>₦{deliveryFee.toLocaleString()}</Text>
            </View>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Platform Fee (10%)</Text>
              <Text style={s.summaryVal}>₦{platformFee.toLocaleString()}</Text>
            </View>
            <View style={s.divider} />
            <View style={s.summaryRow}>
              <Text style={s.totalLabel}>Total</Text>
              <Text style={s.totalVal}>₦{totalAmount.toLocaleString()}</Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Loading Overlay */}
      {isProcessing && (
        <Modal transparent visible={isProcessing}>
          <View style={s.processingOverlay}>
            <Animated.View entering={FadeInDown} style={s.processingCard}>
              <MaterialCommunityIcons name="loading" size={48} color={COLORS.primary} />
              <Text style={s.processingTitle}>Connecting Paystack...</Text>
              <Text style={s.processingSub}>Please do not close the app</Text>
            </Animated.View>
          </View>
        </Modal>
      )}

      {/* Paystack Payment Checkout Modal */}
      {showPaystackModal && (
        <Modal visible={showPaystackModal} animationType="slide" transparent={false}>
          <View style={[s.paystackModalContainer, { paddingTop: Math.max(0, (insets.top || 0) - 24) }]}>
            
            {/* Header */}
            <View style={s.paystackHeader}>
              <View style={s.paystackHeaderLeft}>
                <View style={s.paystackLockBadge}>
                  <MaterialCommunityIcons name="shield-check" size={20} color="#2ECC71" />
                </View>
                <View>
                  <Text style={s.paystackTitle}>Paystack Checkout</Text>
                  <View style={s.paystackSecureRow}>
                    <MaterialCommunityIcons name="lock" size={10} color={COLORS.textMuted} style={{ marginRight: 3 }} />
                    <Text style={s.paystackSubTitle}>Secure 256-Bit SSL Connection</Text>
                  </View>
                </View>
              </View>

              <Pressable 
                onPress={() => {
                  Alert.alert(
                    'Cancel Payment',
                    'Are you sure you want to cancel the payment process?',
                    [
                      { text: 'No, Keep Paying', style: 'cancel' },
                      { 
                        text: 'Yes, Cancel', 
                        style: 'destructive',
                        onPress: () => {
                          setShowPaystackModal(false);
                          Alert.alert('Payment Cancelled', 'Your checkout session has been closed.');
                        } 
                      }
                    ]
                  );
                }} 
                style={s.paystackCloseCircle}
              >
                <MaterialCommunityIcons name="close" size={18} color={COLORS.text} />
              </Pressable>
            </View>

            {/* WebView Component */}
            <WebView 
              source={{ uri: paystackUrl }}
              onNavigationStateChange={handlePaystackNavigationStateChange}
              startInLoadingState={true}
              renderLoading={() => (
                <View style={[StyleSheet.absoluteFill, s.paystackLoadingScreen]}>
                  <Animated.View entering={FadeInDown.duration(400)} style={s.paystackLoadingCard}>
                    <View style={s.paystackLoadingBadge}>
                      <MaterialCommunityIcons name="shield-lock-outline" size={44} color={COLORS.primary} />
                    </View>
                    
                    <Text style={s.paystackLoadingTextTitle}>Securing Connection</Text>
                    <Text style={s.paystackLoadingTextSub}>Opening encrypted gateway to Paystack...</Text>
                    
                    <View style={s.paystackProgressContainer}>
                      <View style={s.paystackProgressBar} />
                    </View>
                    
                    <View style={s.paystackSecurityCompliance}>
                      <MaterialCommunityIcons name="check-decagram" size={14} color="#2ECC71" style={{ marginRight: 4 }} />
                      <Text style={s.paystackComplianceText}>PCI-DSS COMPLIANT</Text>
                    </View>
                  </Animated.View>
                </View>
              )}
            />
          </View>
        </Modal>
      )}

      {/* Bottom Bar */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 15 }]}>
        <Pressable 
          style={s.placeOrderBtn}
          onPress={handlePlaceOrder}
        >
          <Text style={s.placeOrderText}>Place Order · ₦{totalAmount.toLocaleString()}</Text>
        </Pressable>
      </View>

      {/* Address Edit Modal */}
      <Modal visible={addressModal} transparent animationType="none">
        <View style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setAddressModal(false)} />
          <Animated.View 
            entering={SlideInDown} 
            exiting={SlideOutDown}
            style={[s.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
          >
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Delivery Details</Text>
            
            <Text style={s.inputLabel}>Room or Office / Block Number</Text>
            <View style={s.inputWrapper}>
              <MaterialCommunityIcons name="map-marker-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
              <TextInput 
                style={s.input}
                value={newAddress}
                onChangeText={setNewAddress}
                placeholder="e.g. Room 12, Block B"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            <Text style={s.inputLabel}>Phone Number</Text>
            <View style={s.inputWrapper}>
              <MaterialCommunityIcons name="phone-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
              <TextInput 
                style={s.input}
                value={newPhone}
                onChangeText={setNewPhone}
                placeholder="e.g. 0801 234 5678"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="phone-pad"
              />
            </View>

            <Text style={s.inputLabel}>Select Campus Location</Text>
            <Pressable style={s.dropdown} onPress={() => setShowStatePicker(true)}>
              <MaterialCommunityIcons name="map-marker-radius-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
              <Text style={s.dropdownText}>{selectedState}</Text>
              <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.textMuted} />
            </Pressable>

            <Pressable style={s.saveBtn} onPress={handleSaveAddress}>
              <Text style={s.saveBtnText}>Save Address</Text>
            </Pressable>
          </Animated.View>
        </View>

        {/* Nested State Picker Modal */}
        <Modal visible={showStatePicker} transparent animationType="slide">
          <View style={s.pickerOverlay}>
            <View style={s.pickerSheet}>
              <View style={s.pickerHeader}>
                <Text style={s.pickerTitle}>Choose Campus Location</Text>
                <Pressable onPress={() => setShowStatePicker(false)}>
                  <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
                </Pressable>
              </View>
              <FlatList 
                data={CAMPUS_LOCATIONS}
                keyExtractor={item => item}
                renderItem={({ item }) => (
                  <Pressable 
                    style={s.stateItem} 
                    onPress={() => {
                      setSelectedState(item);
                      setShowStatePicker(false);
                    }}
                  >
                    <Text style={[s.stateText, selectedState === item && s.stateTextActive]}>{item}</Text>
                    {selectedState === item && <MaterialCommunityIcons name="check" size={20} color={COLORS.primary} />}
                  </Pressable>
                )}
              />
            </View>
          </View>
        </Modal>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text },
  section: { marginTop: 25, paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  editLink: { fontSize: 13, color: COLORS.primary, fontWeight: FONT.semi },
  card: { backgroundColor: COLORS.surface, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  addressRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  addressContent: { flex: 1, marginLeft: 15 },
  addressText: { fontSize: 14, color: COLORS.text, fontWeight: FONT.medium },
  payRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  payText: { flex: 1, marginLeft: 15, fontSize: 15, fontWeight: FONT.medium, color: COLORS.textSecond },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  radioActive: { borderColor: COLORS.primary },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 5 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  summaryLabel: { fontSize: 14, color: COLORS.textSecond },
  summaryVal: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text },
  totalLabel: { fontSize: 17, fontWeight: FONT.bold, color: COLORS.text },
  totalVal: { fontSize: 19, fontWeight: FONT.bold, color: COLORS.primary },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.surface, padding: 20, borderTopWidth: 1, borderTopColor: COLORS.border },
  placeOrderBtn: { height: 56, backgroundColor: COLORS.primary, borderRadius: 18, justifyContent: 'center', alignItems: 'center', ...SHADOW.md },
  placeOrderText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
  
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24 },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.textMuted, marginBottom: 8, marginTop: 10 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brown50, borderRadius: 16, paddingHorizontal: 16, height: 56, marginBottom: 16 },
  dropdown: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brown50, borderRadius: 16, paddingHorizontal: 16, height: 56, marginBottom: 24 },
  dropdownText: { flex: 1, fontSize: 16, color: COLORS.text },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: COLORS.text },
  saveBtn: { backgroundColor: COLORS.primary, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },

  // Picker
  pickerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  pickerSheet: { backgroundColor: COLORS.white, borderRadius: 24, padding: 20, maxHeight: '80%' },
  pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  pickerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  stateItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  stateText: { fontSize: 16, color: COLORS.text },
  stateTextActive: { color: COLORS.primary, fontWeight: FONT.bold },
  
  // Processing Overlay
  processingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingCard: {
    backgroundColor: COLORS.white,
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
    width: '80%',
    ...SHADOW.lg,
  },
  processingTitle: {
    fontSize: 18,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginTop: 20,
  },
  processingSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  spin: {
    // Note: In real React Native you'd use Animated.timing to spin this
  },

  // Paystack Styles
  paystackModalContainer: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  paystackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 4,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    ...SHADOW.sm,
  },
  paystackHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paystackLockBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  paystackTitle: {
    fontSize: 16,
    fontWeight: FONT.bold,
    color: COLORS.text,
  },
  paystackSecureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  paystackSubTitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
  },
  paystackCloseCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paystackLoadingScreen: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  paystackLoadingCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    width: '85%',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.md,
  },
  paystackLoadingBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(216, 78, 85, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  paystackLoadingTextTitle: {
    fontSize: 18,
    fontWeight: FONT.bold,
    color: COLORS.text,
    textAlign: 'center',
  },
  paystackLoadingTextSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 15,
  },
  paystackProgressContainer: {
    width: '80%',
    height: 4,
    backgroundColor: COLORS.borderLight,
    borderRadius: 2,
    marginTop: 20,
    overflow: 'hidden',
  },
  paystackProgressBar: {
    width: '45%',
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  paystackSecurityCompliance: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
  },
  paystackComplianceText: {
    fontSize: 11,
    fontWeight: FONT.bold,
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },

  // Premium Success Screen Styles
  successRoot: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContainer: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successBadgeBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  successPulseCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(46, 204, 113, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successHeading: {
    fontSize: 26,
    fontFamily: FONT.family.serif,
    fontWeight: FONT.bold,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 14,
    fontWeight: FONT.regular,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 20,
    ...SHADOW.sm,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  receiptLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
  },
  receiptVal: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: FONT.bold,
  },
  receiptDivider: {
    height: 0.8,
    backgroundColor: COLORS.borderLight,
    width: '100%',
  },
  estTimeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: 'rgba(230, 244, 254, 0.5)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(200, 230, 250, 0.4)',
    marginBottom: 30,
  },
  estTitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: FONT.bold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  estValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 2,
  },
  successButtonsWrap: {
    width: '100%',
    gap: 12,
  },
  successTrackBtn: {
    width: '100%',
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...SHADOW.md,
  },
  successTrackText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: FONT.bold,
  },
  successHomeBtn: {
    width: '100%',
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  successHomeText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: FONT.bold,
  },
});
