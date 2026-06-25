import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Dimensions,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, RADIUS, SHADOW } from '@/constants/theme';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';
import { api } from '@/lib/api';

const { width: W, height: H } = Dimensions.get('window');

export default function PerformanceScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { restaurantOrders, myRestaurant, loadSessionData } = useApp();
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);

  // Payout Transaction History State
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Bank Setup States
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankName, setBankName] = useState(myRestaurant?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(myRestaurant?.accountNumber || '');
  const [accountName, setAccountName] = useState(myRestaurant?.accountName || '');
  const [isSavingBank, setIsSavingBank] = useState(false);

  // Withdrawal Request States
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Fetch payout/withdrawal history from backend
  const fetchWithdrawalHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const data = await api.get('/restaurants/my/withdrawals');
      setWithdrawals(data);
    } catch (e) {
      console.log('Error loading withdrawals:', e);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  // Reload data whenever tab is focused
  useFocusEffect(
    useCallback(() => {
      fetchWithdrawalHistory();
      loadSessionData();
      if (myRestaurant) {
        setBankName(myRestaurant.bankName || '');
        setAccountNumber(myRestaurant.accountNumber || '');
        setAccountName(myRestaurant.accountName || '');
      }
    }, [loadSessionData, fetchWithdrawalHistory])
  );

  // Financial Computations
  const completedOrders = useMemo(() => {
    return restaurantOrders.filter(o => o.status === 'completed');
  }, [restaurantOrders]);

  const totalRevenue = useMemo(() => {
    return completedOrders.reduce((sum, o) => sum + o.total, 0);
  }, [completedOrders]);

  const withdrawnAmount = myRestaurant?.withdrawnAmount || 0;
  const availableBalance = Math.max(0, totalRevenue - withdrawnAmount);

  const totalItemsSold = useMemo(() => {
    return completedOrders.reduce((sum, o) => sum + o.items.reduce((s: number, i: any) => s + i.qty, 0), 0);
  }, [completedOrders]);

  // Dynamic calculations for best selling dishes
  const topDishes = useMemo(() => {
    const counts: Record<string, { name: string; qty: number; totalRev: number }> = {};
    completedOrders.forEach(order => {
      order.items.forEach((item: any) => {
        if (!counts[item.name]) {
          counts[item.name] = { name: item.name, qty: 0, totalRev: 0 };
        }
        counts[item.name].qty += item.qty;
        counts[item.name].totalRev += (item.price || 0) * item.qty;
      });
    });
    return Object.values(counts)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 3); // top 3 dishes
  }, [completedOrders]);

  const stats = [
    { label: 'Total Earnings', value: `₦${totalRevenue.toLocaleString()}`, icon: 'cash-multiple', color: COLORS.green },
    { label: 'Total Payouts', value: `₦${withdrawnAmount.toLocaleString()}`, icon: 'bank-transfer-out', color: COLORS.red },
    { label: 'Avg Order Value', value: `₦${(completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, icon: 'calculator', color: COLORS.primary },
    { label: 'Completed Orders', value: completedOrders.length.toString(), icon: 'check-decagram', color: '#8E44AD' },
  ];

  // Request withdrawal trigger
  const handleOpenWithdraw = () => {
    if (!myRestaurant?.bankName || !myRestaurant?.accountNumber) {
      Alert.alert(
        'Bank Setup Required',
        'Please link a payout bank account before requesting a withdrawal.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Set Up Bank', onPress: () => setShowBankModal(true) }
        ]
      );
      return;
    }
    if (availableBalance <= 0) {
      Alert.alert('No Available Balance', 'Your payout balance is ₦0. Complete orders to earn revenue.');
      return;
    }
    setWithdrawAmount('');
    setShowWithdrawModal(true);
  };

  const handleSaveBankDetails = async () => {
    if (!bankName.trim() || !accountNumber.trim() || !accountName.trim()) {
      Alert.alert('Error', 'Please fill in all bank account fields');
      return;
    }
    if (accountNumber.length !== 10) {
      Alert.alert('Error', 'Account number must be exactly 10 digits');
      return;
    }
    
    setIsSavingBank(true);
    try {
      await api.post('/restaurants/my/bank', { bankName, accountNumber, accountName });
      await loadSessionData();
      setIsSavingBank(false);
      setShowBankModal(false);
      Alert.alert('Success', 'Bank details saved successfully');
    } catch (e: any) {
      setIsSavingBank(false);
      Alert.alert('Error', e.message || 'Failed to save bank account');
    }
  };

  const handleRequestWithdrawal = async () => {
    const amountNum = Number(withdrawAmount);
    if (!withdrawAmount.trim() || isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid withdrawal amount');
      return;
    }
    if (amountNum > availableBalance) {
      Alert.alert('Error', `Requested amount exceeds available balance of ₦${availableBalance.toLocaleString()}`);
      return;
    }
    if (amountNum < 1000) {
      Alert.alert('Error', 'Minimum withdrawal amount is ₦1,000');
      return;
    }

    setIsWithdrawing(true);
    try {
      await api.post('/restaurants/my/withdraw', { amount: amountNum });
      await loadSessionData();
      await fetchWithdrawalHistory();
      setIsWithdrawing(false);
      setShowWithdrawModal(false);
      Alert.alert('Success', `Withdrawal request of ₦${amountNum.toLocaleString()} submitted successfully.`);
    } catch (e: any) {
      setIsWithdrawing(false);
      Alert.alert('Error', e.message || 'Failed to submit withdrawal');
    }
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <View style={s.headerLeft}>
          <Text style={s.headerEyebrow}>Store Finances</Text>
          <Text style={s.headerTitle}>Earnings & Reports</Text>
        </View>
        <Pressable style={s.headerIconBtn} onPress={() => setShowAppSwitcher(true)}>
          <MaterialCommunityIcons name="apps" size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        
        {/* PREMIUMavailable balance GRADIENT CARD */}
        <Animated.View entering={FadeInUp.duration(600)} style={s.balanceCard}>
          <Text style={s.balanceLabel}>Available Balance</Text>
          <Text style={s.balanceValue}>₦{availableBalance.toLocaleString()}</Text>
          <Text style={s.balanceSub}>Ready for Payout Withdrawal</Text>
          
          <View style={s.balanceCtaRow}>
            <Pressable style={s.withdrawCta} onPress={handleOpenWithdraw}>
              <MaterialCommunityIcons name="bank-transfer-in" size={20} color={COLORS.primary} style={{ marginRight: 6 }} />
              <Text style={s.withdrawCtaText}>Withdraw Funds</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* BANK ACCOUNT STATS BAR */}
        <Animated.View entering={FadeInDown.delay(100)} style={s.bankDetailsBar}>
          <View style={{ flex: 1 }}>
            <Text style={s.bankLabel}>Payout Destination Bank</Text>
            {myRestaurant?.bankName ? (
              <Text style={s.bankValueText}>{myRestaurant.bankName} • {myRestaurant.accountNumber}</Text>
            ) : (
              <Text style={s.bankValueTextPlaceholder}>No payout bank account configured</Text>
            )}
          </View>
          <Pressable style={s.bankEditBtn} onPress={() => setShowBankModal(true)}>
            <Text style={s.bankEditBtnText}>{myRestaurant?.bankName ? 'Change' : 'Link Bank'}</Text>
          </Pressable>
        </Animated.View>

        {/* CORE STATS GRID */}
        <View style={s.grid}>
          {stats.map((stat, i) => (
            <Animated.View 
              key={stat.label} 
              entering={FadeInDown.delay(150 + i * 80)} 
              style={s.statCard}
            >
              <View style={[s.iconCircle, { backgroundColor: stat.color + '10' }]}>
                <MaterialCommunityIcons name={stat.icon as any} size={18} color={stat.color} />
              </View>
              <Text style={s.statLabel}>{stat.label}</Text>
              <Text style={[s.statValue, { color: stat.color === COLORS.green ? COLORS.green : COLORS.text }]}>{stat.value}</Text>
            </Animated.View>
          ))}
        </View>

        {/* CHART SECTION */}
        <View style={s.chartSection}>
          <Text style={s.sectionTitle}>Weekly Revenue Distribution</Text>
          <View style={s.chartBox}>
            <View style={s.bars}>
              {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
                <View key={i} style={s.barWrapper}>
                  <View style={[s.bar, { height: h, backgroundColor: i === 6 ? COLORS.primary : '#E0E6ED' }]} />
                  <Text style={s.dayText}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'][i]}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* DYNAMIC TOP DISHES SECTION */}
        {topDishes.length > 0 && (
          <View style={s.topDishesSection}>
            <Text style={s.sectionTitle}>Top Selling Dishes</Text>
            <View style={s.topDishesCard}>
              {topDishes.map((dish, i) => (
                <View key={i}>
                  <View style={s.dishRow}>
                    <View style={s.dishLeft}>
                      <View style={[s.dishNumberBox, { backgroundColor: i === 0 ? COLORS.ownerAccent + '15' : COLORS.borderLight }]}>
                        <Text style={[s.dishNumberText, { color: i === 0 ? COLORS.ownerAccent : COLORS.textSub }]}>#{i+1}</Text>
                      </View>
                      <View>
                        <Text style={s.dishNameText}>{dish.name}</Text>
                        <Text style={s.dishSoldText}>{dish.qty} servings sold</Text>
                      </View>
                    </View>
                    <Text style={s.dishRevText}>₦{dish.totalRev.toLocaleString()}</Text>
                  </View>
                  {i < topDishes.length - 1 && <View style={s.dishDivider} />}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* WITHDRAWAL TRANSACTION HISTORY LIST */}
        <View style={s.payoutListSection}>
          <Text style={s.sectionTitle}>Payout Transactions History</Text>
          
          {loadingHistory ? (
            <ActivityIndicator size="small" color={COLORS.primary} style={{ padding: 20 }} />
          ) : withdrawals.length > 0 ? (
            withdrawals.map((w, i) => (
              <View key={w._id || i} style={s.payoutItem}>
                <View style={s.payoutItemLeft}>
                  <View style={[s.payoutStatusDot, { 
                    backgroundColor: w.status === 'completed' ? COLORS.green : w.status === 'cancelled' ? COLORS.red : '#F39C12' 
                  }]} />
                  <View>
                    <Text style={s.payoutRef}>Ref: #{w._id.slice(-6).toUpperCase()}</Text>
                    <Text style={s.payoutDate}>{new Date(w.createdAt).toLocaleDateString([], { dateStyle: 'medium' })} • {w.bankDetails.bankName}</Text>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={s.payoutAmt}>₦{w.amount.toLocaleString()}</Text>
                  <Text style={[s.payoutStatusText, { 
                    color: w.status === 'completed' ? COLORS.green : w.status === 'cancelled' ? COLORS.red : '#F39C12'
                  }]}>
                    {w.status === 'completed' ? 'Paid out' : w.status === 'cancelled' ? 'Declined' : 'Processing'}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={s.emptyHistoryCard}>
              <MaterialCommunityIcons name="history" size={32} color={COLORS.border} />
              <Text style={s.emptyHistoryText}>No payout requests yet</Text>
            </View>
          )}
        </View>
        
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Switcher Modal */}
      <AppSwitcherModal 
        visible={showAppSwitcher} 
        onClose={() => setShowAppSwitcher(false)} 
        currentRole="owner" 
      />

      {/* Link Bank Modal */}
      <Modal visible={showBankModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => !isSavingBank && setShowBankModal(false)} />
          
          <Animated.View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Link Payout Bank Account</Text>
            <Text style={s.modalSubtitle}>Configure your payout recipient account. Withdrawals are processed to this bank.</Text>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              <Text style={s.inputLabel}>Bank Name</Text>
              <View style={s.inputBox}>
                <MaterialCommunityIcons name="bank-outline" size={20} color={COLORS.brown400} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={bankName}
                  onChangeText={setBankName}
                  placeholder="e.g. GTBank, Zenith, Access"
                  placeholderTextColor={COLORS.brown300}
                />
              </View>

              <Text style={s.inputLabel}>Account Number</Text>
              <View style={s.inputBox}>
                <MaterialCommunityIcons name="numeric" size={20} color={COLORS.brown400} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  placeholder="10-digit number"
                  placeholderTextColor={COLORS.brown300}
                  keyboardType="numeric"
                  maxLength={10}
                />
              </View>

              <Text style={s.inputLabel}>Account Name</Text>
              <View style={s.inputBox}>
                <MaterialCommunityIcons name="account-card-outline" size={20} color={COLORS.brown400} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={accountName}
                  onChangeText={setAccountName}
                  placeholder="Legal business account name"
                  placeholderTextColor={COLORS.brown300}
                  autoCapitalize="words"
                />
              </View>

              <Pressable 
                style={[s.saveBtn, isSavingBank && { opacity: 0.7 }]} 
                onPress={handleSaveBankDetails}
                disabled={isSavingBank}
              >
                {isSavingBank ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={s.saveBtnText}>Save Account Details</Text>
                    <MaterialCommunityIcons name="check" size={20} color="#fff" />
                  </>
                )}
              </Pressable>
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Withdrawal Drawer Modal */}
      <Modal visible={showWithdrawModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => !isWithdrawing && setShowWithdrawModal(false)} />
          
          <Animated.View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Request Payout Payout</Text>
            
            <View style={s.balanceInfoBox}>
              <Text style={s.balanceInfoLabel}>Available Payout Balance</Text>
              <Text style={s.balanceInfoVal}>₦{availableBalance.toLocaleString()}</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              
              {/* Recipient Account Details Summary */}
              <View style={s.bankPreviewCard}>
                <MaterialCommunityIcons name="bank-check" size={24} color={COLORS.primary} style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={s.bankPreviewLabel}>Paying into Recipient Bank:</Text>
                  <Text style={s.bankPreviewText}>{myRestaurant?.bankName} • {myRestaurant?.accountNumber}</Text>
                  <Text style={s.bankPreviewSub}>{myRestaurant?.accountName}</Text>
                </View>
              </View>

              <Text style={s.inputLabel}>Payout Request Amount (₦)</Text>
              <View style={s.inputBox}>
                <MaterialCommunityIcons name="cash" size={20} color={COLORS.brown400} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={withdrawAmount}
                  onChangeText={setWithdrawAmount}
                  placeholder="e.g. 10000"
                  placeholderTextColor={COLORS.brown300}
                  keyboardType="numeric"
                />
              </View>
              <Text style={s.withdrawHelperText}>Minimum payout request: ₦1,000. Balance is instantly deducted from your dashboard upon confirmation.</Text>

              <Pressable 
                style={[s.withdrawBtn, isWithdrawing && { opacity: 0.7 }]} 
                onPress={handleRequestWithdrawal}
                disabled={isWithdrawing}
              >
                {isWithdrawing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={s.withdrawBtnText}>Confirm Withdrawal</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
                  </>
                )}
              </Pressable>
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {},
  headerEyebrow: { fontSize: 11, color: COLORS.textMuted, fontWeight: FONT.medium },
  headerTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text, marginTop: 2 },
  headerIconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.brown50, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  
  content: { padding: 20 },
  
  // Available Balance Gradient Card
  balanceCard: { 
    backgroundColor: COLORS.primary, 
    borderRadius: 24, 
    padding: 24, 
    alignItems: 'center', 
    marginBottom: 16,
    ...SHADOW.md
  },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: FONT.medium },
  balanceValue: { color: '#fff', fontSize: 34, fontWeight: FONT.black, marginVertical: 6 },
  balanceSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: FONT.bold, letterSpacing: 0.5, textTransform: 'uppercase' },
  balanceCtaRow: { marginTop: 16, flexDirection: 'row', width: '100%', justifyContent: 'center' },
  withdrawCta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
    ...SHADOW.sm
  },
  withdrawCtaText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: FONT.bold,
  },

  // Bank Setup bar
  bankDetailsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
    ...SHADOW.sm
  },
  bankLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: FONT.bold, textTransform: 'uppercase', letterSpacing: 0.5 },
  bankValueText: { fontSize: 13, color: COLORS.text, fontWeight: FONT.bold, marginTop: 2 },
  bankValueTextPlaceholder: { fontSize: 13, color: COLORS.textMuted, fontWeight: FONT.medium, marginTop: 2, fontStyle: 'italic' },
  bankEditBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, backgroundColor: COLORS.brown50, borderWidth: 1, borderColor: COLORS.border },
  bankEditBtnText: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.primary },

  // Stats Grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  statCard: { 
    width: (W - 52) / 2, 
    backgroundColor: COLORS.white, 
    borderRadius: 20, 
    padding: 16, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    ...SHADOW.sm
  },
  iconCircle: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: FONT.bold },

  // Chart section
  chartSection: { marginBottom: 24 },
  sectionTitle: { fontSize: 17, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 14 },
  chartBox: { backgroundColor: COLORS.white, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: COLORS.border },
  bars: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 110 },
  barWrapper: { alignItems: 'center', gap: 8 },
  bar: { width: 22, borderRadius: 11 },
  dayText: { fontSize: 10, color: COLORS.textMuted, fontWeight: FONT.bold },

  // Dynamic Top Dishes
  topDishesSection: { marginBottom: 24 },
  topDishesCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    ...SHADOW.sm
  },
  dishRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  dishLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dishNumberBox: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  dishNumberText: { fontSize: 12, fontWeight: FONT.bold },
  dishNameText: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  dishSoldText: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  dishRevText: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.ownerAccent },
  dishDivider: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: 12 },

  // Payout request list
  payoutListSection: { gap: 12 },
  payoutItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: COLORS.white, 
    padding: 16, 
    borderRadius: 18, 
    borderWidth: 1, 
    borderColor: COLORS.border 
  },
  payoutItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  payoutStatusDot: { width: 8, height: 8, borderRadius: 4 },
  payoutRef: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  payoutDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  payoutAmt: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text },
  payoutStatusText: { fontSize: 11, fontWeight: FONT.bold, marginTop: 2, textTransform: 'capitalize' },
  emptyHistoryCard: { padding: 30, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 20, borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.border },
  emptyHistoryText: { color: COLORS.textMuted, marginTop: 8, fontSize: 13 },

  // Payout modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    maxHeight: H * 0.8,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 20,
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: FONT.bold,
    color: COLORS.textMuted,
    marginBottom: 8,
    marginTop: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brown50,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: FONT.medium,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    ...SHADOW.md,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: FONT.bold,
  },

  // Withdrawal popup details
  balanceInfoBox: {
    backgroundColor: 'rgba(230, 244, 254, 0.4)',
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(200, 230, 250, 0.3)',
  },
  balanceInfoLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: FONT.bold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  balanceInfoVal: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.primary,
    marginTop: 4,
  },
  bankPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    ...SHADOW.sm,
  },
  bankPreviewLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: FONT.bold,
    textTransform: 'uppercase',
  },
  bankPreviewText: {
    fontSize: 15,
    fontWeight: FONT.bold,
    color: COLORS.text,
    marginTop: 2,
  },
  bankPreviewSub: {
    fontSize: 12,
    color: COLORS.textSub,
    marginTop: 1,
  },
  withdrawHelperText: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginTop: 6,
    paddingHorizontal: 4,
  },
  withdrawBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    ...SHADOW.md,
  },
  withdrawBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: FONT.bold,
  },
});
