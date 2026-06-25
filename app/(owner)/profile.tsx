import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { 
  View, Alert, Modal, Text, TextInput, Pressable, StyleSheet, 
  Dimensions, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, RADIUS, SHADOW } from '../../constants/theme';
import { ProfileTemplate, ProfileSection } from '@/components/ProfileTemplate';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import Animated from 'react-native-reanimated';

const { width: W, height: H } = Dimensions.get('window');

export default function OwnerProfile() {
  const router = useRouter();
  const { userName, role, logout, menuItems, restaurantOrders, myRestaurant, loadSessionData } = useApp();
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);

  // Bank Account Modal States
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankName, setBankName] = useState(myRestaurant?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(myRestaurant?.accountNumber || '');
  const [accountName, setAccountName] = useState(myRestaurant?.accountName || '');
  const [isSavingBank, setIsSavingBank] = useState(false);

  // Withdrawal Modal States
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  useEffect(() => {
    if (myRestaurant) {
      setBankName(myRestaurant.bankName || '');
      setAccountNumber(myRestaurant.accountNumber || '');
      setAccountName(myRestaurant.accountName || '');
    }
  }, [myRestaurant]);

  const totalRevenue = restaurantOrders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + o.total, 0);

  const withdrawnAmount = myRestaurant?.withdrawnAmount || 0;
  const availableBalance = Math.max(0, totalRevenue - withdrawnAmount);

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
      await api.post('/restaurants/my/bank', {
        bankName,
        accountNumber,
        accountName
      });
      await loadSessionData(); // reload restaurant details from server
      setIsSavingBank(false);
      setShowBankModal(false);
      Alert.alert('Success', 'Bank details saved successfully');
    } catch (e: any) {
      setIsSavingBank(false);
      Alert.alert('Error', e.message || 'Failed to save bank account');
    }
  };

  const handleOpenWithdraw = () => {
    // Verify bank account exists first
    if (!myRestaurant?.bankName || !myRestaurant?.accountNumber) {
      Alert.alert(
        'Setup Required',
        'Please set up your Bank Account Details before requesting a payout.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Bank Account', onPress: () => setShowBankModal(true) }
        ]
      );
      return;
    }
    if (availableBalance <= 0) {
      Alert.alert('No Funds Available', 'Your available payout balance is currently ₦0. Complete orders to earn revenue.');
      return;
    }
    setWithdrawAmount('');
    setShowWithdrawModal(true);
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
      Alert.alert('Error', 'Minimum withdrawal request is ₦1,000');
      return;
    }

    setIsWithdrawing(true);
    try {
      await api.post('/restaurants/my/withdraw', { amount: amountNum });
      await loadSessionData(); // refreshes restaurant withdrawnAmount & balance
      setIsWithdrawing(false);
      setShowWithdrawModal(false);
      Alert.alert(
        'Request Submitted',
        `Your withdrawal request of ₦${amountNum.toLocaleString()} has been submitted. It has been deducted from your active balance and will be processed shortly by the admin.`
      );
    } catch (e: any) {
      setIsWithdrawing(false);
      Alert.alert('Error', e.message || 'Failed to submit withdrawal request');
    }
  };

  const sections: ProfileSection[] = [
    {
      title: "Store Management",
      items: [
        { 
          icon: "clipboard-list-outline", 
          title: "Customer Orders", 
          sub: "View & manage incoming orders",
          onPress: () => router.push('/restaurant-orders' as any)
        },
        { 
          icon: "food-fork-drink", 
          title: "Menu Management", 
          sub: "Add dishes & set availability",
          onPress: () => router.push('/manage-menu' as any)
        },
      ]
    },
    {
      title: "Business Payouts",
      items: [
        { 
          icon: "bank-outline", 
          title: "Add/Edit Bank Details", 
          sub: myRestaurant?.bankName ? `${myRestaurant.bankName} • ${myRestaurant.accountNumber}` : "Set up bank account for payouts",
          onPress: () => setShowBankModal(true)
        },
        { 
          icon: "cash-refund", 
          title: "Request Withdrawal", 
          sub: `Available: ₦${availableBalance.toLocaleString()}`,
          onPress: handleOpenWithdraw
        },
      ]
    },
    {
      title: "Business Account",
      items: [
        { 
          icon: "account-cog", 
          title: "Personal Profile", 
          sub: "Update name & email",
          onPress: () => router.push('/edit-profile' as any)
        },
        { 
          icon: "store", 
          title: "Restaurant Details", 
          sub: "Logo, name, address",
          onPress: () => router.push('/(owner)/restaurant-details' as any)
        },
        { 
          icon: "credit-card-outline", 
          title: "Billing Details", 
          sub: "Payment methods",
          onPress: () => router.push('/payment-methods' as any)
        },
      ]
    },
    {
      title: "Resources",
      items: [
        { 
          icon: "chart-bar", 
          title: "Performance Reports", 
          sub: "Monthly summary",
          onPress: () => router.push('/(owner)/performance' as any)
        },
        { 
          icon: "lock-outline", 
          title: "Change Password", 
          sub: "Secure your account",
          onPress: () => router.push('/change-password' as any)
        },
        { 
          icon: "help-circle-outline", 
          title: "Manager Help",
          onPress: () => router.push('/help-center' as any)
        },
        { 
          icon: "logout-variant", 
          title: "Sign Out", 
          color: COLORS.red,
          onPress: async () => {
            await logout();
            router.replace('/welcome');
          }
        },
      ]
    }
  ];

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <ProfileTemplate
        title="Store Settings"
        user={{
          name: myRestaurant?.name || `${userName}'s Kitchen`,
          email: myRestaurant?.address || 'Verified Business Partner',
          avatar: myRestaurant?.image || 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=200&h=200&fit=crop'
        }}
        stats={[
          { label: "Active Orders", value: restaurantOrders.filter(o => o.status === 'pending').length },
          { label: "Withdrawn", value: `₦${(withdrawnAmount / 1000).toFixed(1)}k` },
          { label: "Balance", value: `₦${(availableBalance / 1000).toFixed(1)}k` }
        ]}
        sections={sections}
        footer={`Winnerson Network v1.0 • ${role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Manager'}`}
        onSwitchRole={() => setShowAppSwitcher(true)}
      />

      {/* App Switcher Modal */}
      <AppSwitcherModal 
        visible={showAppSwitcher} 
        onClose={() => setShowAppSwitcher(false)} 
        currentRole="owner" 
      />

      {/* Add Bank Modal */}
      <Modal visible={showBankModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => !isSavingBank && setShowBankModal(false)} />
          
          <Animated.View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Configure Payout Bank</Text>
            <Text style={s.modalSubtitle}>All withdrew funds will be paid into this account.</Text>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              <Text style={s.inputLabel}>Bank Name</Text>
              <View style={s.inputBox}>
                <MaterialCommunityIcons name="bank-outline" size={20} color={COLORS.brown400} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={bankName}
                  onChangeText={setBankName}
                  placeholder="e.g. GTBank, Access Bank, Kuda"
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
                  placeholder="e.g. John Doe Enterprises"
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

      {/* Payout Withdrawal Modal */}
      <Modal visible={showWithdrawModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => !isWithdrawing && setShowWithdrawModal(false)} />
          
          <Animated.View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Request Payout Withdrawal</Text>
            
            <View style={s.balanceInfoBox}>
              <Text style={s.balanceInfoLabel}>Available Payout Balance</Text>
              <Text style={s.balanceInfoVal}>₦{availableBalance.toLocaleString()}</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              {/* Recipient Details Card */}
              <View style={s.bankPreviewCard}>
                <MaterialCommunityIcons name="bank-check" size={24} color={COLORS.primary} style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={s.bankPreviewLabel}>Paying to Recipient Bank:</Text>
                  <Text style={s.bankPreviewText}>{myRestaurant?.bankName} • {myRestaurant?.accountNumber}</Text>
                  <Text style={s.bankPreviewSub}>{myRestaurant?.accountName}</Text>
                </View>
              </View>

              <Text style={s.inputLabel}>Amount to Withdraw (₦)</Text>
              <View style={s.inputBox}>
                <MaterialCommunityIcons name="cash" size={20} color={COLORS.brown400} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={withdrawAmount}
                  onChangeText={setWithdrawAmount}
                  placeholder="e.g. 5000"
                  placeholderTextColor={COLORS.brown300}
                  keyboardType="numeric"
                />
              </View>
              <Text style={s.withdrawHelperText}>Minimum payout request: ₦1,000. Balance is deducted instantly upon submission.</Text>

              <Pressable 
                style={[s.withdrawBtn, isWithdrawing && { opacity: 0.7 }]} 
                onPress={handleRequestWithdrawal}
                disabled={isWithdrawing}
              >
                {isWithdrawing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={s.withdrawBtnText}>Confirm Payout Request</Text>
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

  // Withdraw Modal Styles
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
