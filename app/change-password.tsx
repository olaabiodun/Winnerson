import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, SHADOW } from '@/constants/theme';

export default function ChangePasswordScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleUpdate = async () => {
    if (!currentPass || !newPass || !confirmPass) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (newPass !== confirmPass) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    if (newPass.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // Simulate API Call
      await new Promise(resolve => setTimeout(resolve, 1500));
      Alert.alert('Success', 'Your password has been updated successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Change Password</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.illustrationBox}>
            <View style={s.lockIconBg}>
              <MaterialCommunityIcons name="shield-lock-outline" size={40} color={COLORS.primary} />
            </View>
            <Text style={s.illustrationText}>Your new password must be different from your previous password</Text>
          </View>

          <View style={s.form}>
            <View style={s.inputGroup}>
              <Text style={s.label}>Current Password</Text>
              <View style={s.inputWrapper}>
                <MaterialCommunityIcons name="lock-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
                <TextInput 
                  style={s.input}
                  value={currentPass}
                  onChangeText={setCurrentPass}
                  placeholder="••••••••"
                  secureTextEntry={!showPass}
                  placeholderTextColor={COLORS.textMuted}
                />
                <Pressable onPress={() => setShowPass(!showPass)}>
                  <MaterialCommunityIcons 
                    name={showPass ? "eye-off-outline" : "eye-outline"} 
                    size={20} color={COLORS.textMuted} 
                  />
                </Pressable>
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>New Password</Text>
              <View style={s.inputWrapper}>
                <MaterialCommunityIcons name="lock-plus-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
                <TextInput 
                  style={s.input}
                  value={newPass}
                  onChangeText={setNewPass}
                  placeholder="••••••••"
                  secureTextEntry={!showPass}
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Confirm New Password</Text>
              <View style={s.inputWrapper}>
                <MaterialCommunityIcons name="lock-check-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
                <TextInput 
                  style={s.input}
                  value={confirmPass}
                  onChangeText={setConfirmPass}
                  placeholder="••••••••"
                  secureTextEntry={!showPass}
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <Pressable 
              style={[s.updateBtn, loading && s.disabledBtn]} 
              onPress={handleUpdate}
              disabled={loading}
            >
              <Text style={s.updateBtnText}>{loading ? 'Updating...' : 'Update Password'}</Text>
            </Pressable>

            <Pressable style={s.forgotBtn}>
              <Text style={s.forgotText}>Forgot your current password?</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  content: { padding: 24 },
  illustrationBox: {
    alignItems: 'center',
    marginBottom: 32,
  },
  lockIconBg: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  illustrationText: {
    fontSize: 14, color: COLORS.textMuted,
    textAlign: 'center', lineHeight: 20,
    paddingHorizontal: 40,
  },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text, marginLeft: 4 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: COLORS.text },
  updateBtn: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    ...SHADOW.md,
  },
  disabledBtn: { opacity: 0.7 },
  updateBtnText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
  forgotBtn: { alignItems: 'center', marginTop: 10 },
  forgotText: { fontSize: 14, color: COLORS.primary, fontWeight: FONT.semi },
});
