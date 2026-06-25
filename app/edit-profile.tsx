import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT } from '@/constants/theme';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, updateUser } = useApp();
  
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [loading, setLoading] = useState(false);

  const getInitials = (n: string) => {
    if (!n) return '??';
    const parts = n.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return n.slice(0, 2).toUpperCase();
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need gallery access to update your avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      updateUser({ name, avatar });
      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={[s.header, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={() => router.back()} style={s.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
          </Pressable>
          <Text style={s.headerTitle}>Edit Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={s.content}>
          {/* Avatar Section */}
          <View style={s.avatarSection}>
            <Pressable onPress={handlePickImage} style={s.avatarWrap}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={s.avatar} />
              ) : (
                <View style={[s.avatar, s.initialAvatar]}>
                  <Text style={s.initialText}>{getInitials(name)}</Text>
                </View>
              )}
              <View style={s.cameraOverlay}>
                <MaterialCommunityIcons name="camera" size={20} color="#fff" />
              </View>
            </Pressable>
            <Text style={s.changePhotoText}>Change Profile Photo</Text>
          </View>

          <View style={s.inputGroup}>
            <Text style={s.label}>Full Name</Text>
            <View style={s.inputWrapper}>
              <MaterialCommunityIcons name="account-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
              <TextInput 
                style={s.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={s.inputGroup}>
            <Text style={s.label}>Email Address (Cannot be changed)</Text>
            <View style={[s.inputWrapper, s.disabledInput]}>
              <MaterialCommunityIcons name="email-outline" size={20} color={COLORS.border} style={s.inputIcon} />
              <TextInput 
                style={[s.input, { color: COLORS.border }]}
                value={user.email}
                editable={false}
              />
              <MaterialCommunityIcons name="lock-outline" size={16} color={COLORS.border} />
            </View>
          </View>

          <View style={s.infoBox}>
            <MaterialCommunityIcons name="information-outline" size={18} color={COLORS.primary} />
            <Text style={s.infoText}>Your email address is linked to your account and cannot be modified for security reasons.</Text>
          </View>
        </ScrollView>

        <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <Pressable style={[s.saveBtn, loading && s.disabledBtn]} onPress={handleSave} disabled={loading}>
            <Text style={s.saveBtnText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 15, backgroundColor: COLORS.white },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  content: { padding: 20 },
  
  avatarSection: { alignItems: 'center', marginBottom: 30 },
  avatarWrap: { width: 100, height: 100, borderRadius: 50, overflow: 'hidden', position: 'relative' },
  avatar: { width: '100%', height: '100%' },
  initialAvatar: { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  initialText: { color: '#fff', fontSize: 32, fontWeight: FONT.bold },
  cameraOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  changePhotoText: { marginTop: 10, fontSize: 14, color: COLORS.primary, fontWeight: FONT.bold },

  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text, marginBottom: 8, marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, paddingHorizontal: 16, height: 56, borderWidth: 1, borderColor: COLORS.border },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: COLORS.text },
  disabledInput: { backgroundColor: COLORS.brown50, borderColor: COLORS.borderLight },
  infoBox: { flexDirection: 'row', backgroundColor: COLORS.primaryLight + '30', padding: 16, borderRadius: 16, marginTop: 10, gap: 12 },
  infoText: { flex: 1, fontSize: 13, color: COLORS.primary, lineHeight: 18 },
  footer: { padding: 20, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  saveBtn: { backgroundColor: COLORS.primary, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  disabledBtn: { opacity: 0.7 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
});
