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
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, RADIUS, SHADOW } from '@/constants/theme';

const VEHICLE_TYPES = ['AC Luxury', 'Executive', 'Standard', 'Mini Bus'];

export default function VehicleDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, updateVehicle } = useApp();
  
  const [model, setModel] = useState(user.vehicle?.model || '');
  const [plate, setPlate] = useState(user.vehicle?.plate || '');
  const [type, setType] = useState(user.vehicle?.type || 'Standard');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(!user.vehicle);

  const hasVehicle = user.vehicle && user.vehicle.model;

  const handleSave = async () => {
    if (!model || !plate) {
      Alert.alert('Error', 'Please fill in all vehicle details');
      return;
    }
    
    setLoading(true);
    try {
      await updateVehicle({ model, plate, type });
      setIsEditing(false);
      Alert.alert('Success', 'Vehicle details updated');
    } catch (e) {
      Alert.alert('Error', 'Failed to update vehicle details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Vehicle',
      'Are you sure you want to remove your vehicle registration? You won\'t be able to post routes until you add it again.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await updateVehicle(null);
              setModel(''); setPlate(''); setType('Standard');
              setIsEditing(true);
            } catch (e) {
              Alert.alert('Error', 'Failed to delete vehicle');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <View style={[s.header, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={() => router.back()} style={s.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
          </Pressable>
          <Text style={s.headerTitle}>Vehicle Details</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={s.content}>
          {hasVehicle && !isEditing ? (
            <Animated.View entering={FadeInUp} style={s.vehicleCard}>
              <View style={s.cardHeaderRow}>
                <View style={s.busIconBg}>
                  <MaterialCommunityIcons name="bus" size={32} color={COLORS.primary} />
                </View>
                <View style={s.statusBadge}>
                  <View style={s.statusDot} />
                  <Text style={s.statusText}>Active</Text>
                </View>
              </View>

              <Text style={s.cardModel}>{user.vehicle?.model}</Text>
              <Text style={s.cardPlate}>{user.vehicle?.plate}</Text>

              <View style={s.cardInfoRow}>
                <View style={s.infoChip}>
                  <MaterialCommunityIcons name="tag-outline" size={12} color={COLORS.textMuted} />
                  <Text style={s.infoChipText}>{user.vehicle?.type}</Text>
                </View>
                <View style={s.infoChip}>
                  <MaterialCommunityIcons name="check-decagram" size={12} color={COLORS.green} />
                  <Text style={[s.infoChipText, { color: COLORS.green }]}>Verified</Text>
                </View>
              </View>

              <View style={s.cardActions}>
                <Pressable style={s.editBtn} onPress={() => setIsEditing(true)}>
                  <MaterialCommunityIcons name="pencil-outline" size={18} color={COLORS.primary} />
                  <Text style={s.editBtnText}>Edit Details</Text>
                </Pressable>
                <Pressable style={s.deleteBtn} onPress={handleDelete}>
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={COLORS.red} />
                </Pressable>
              </View>
            </Animated.View>
          ) : (
            <>
              <View style={s.illustrationBox}>
                <View style={s.busIconBg}>
                  <MaterialCommunityIcons name="bus" size={40} color={COLORS.primary} />
                </View>
                <Text style={s.illustrationText}>
                  {hasVehicle ? 'Update your vehicle information' : 'Register your vehicle to start receiving trip requests'}
                </Text>
              </View>

              <View style={s.inputGroup}>
                <Text style={s.label}>Vehicle Model</Text>
                <View style={s.inputWrapper}>
                  <MaterialCommunityIcons name="car-info" size={20} color={COLORS.textMuted} style={s.inputIcon} />
                  <TextInput 
                    style={s.input}
                    value={model}
                    onChangeText={setModel}
                    placeholder="e.g. Toyota Hiace"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={s.inputGroup}>
                <Text style={s.label}>Plate Number</Text>
                <View style={s.inputWrapper}>
                  <MaterialCommunityIcons name="card-account-details-outline" size={20} color={COLORS.textMuted} style={s.inputIcon} />
                  <TextInput 
                    style={s.input}
                    value={plate}
                    onChangeText={v => setPlate(v.toUpperCase())}
                    placeholder="e.g. LAG-123-XY"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>
              </View>

              <View style={s.inputGroup}>
                <Text style={s.label}>Vehicle Type</Text>
                <View style={s.typeGrid}>
                  {VEHICLE_TYPES.map((t) => (
                    <Pressable 
                      key={t} 
                      style={[s.typeItem, type === t && s.typeItemActive]}
                      onPress={() => setType(t)}
                    >
                      <Text style={[s.typeText, type === t && s.typeTextActive]}>{t}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {isEditing && hasVehicle && (
                <Pressable style={s.cancelEditBtn} onPress={() => setIsEditing(false)}>
                  <Text style={s.cancelEditText}>Cancel Editing</Text>
                </Pressable>
              )}
            </>
          )}

          <View style={s.infoBox}>
            <MaterialCommunityIcons name="shield-check-outline" size={18} color={COLORS.green} />
            <Text style={s.infoText}>Your vehicle must pass our safety inspection before it can be verified for trips.</Text>
          </View>
        </ScrollView>

        {isEditing && (
          <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <Pressable 
              style={[s.saveBtn, loading && s.disabledBtn]} 
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={s.saveBtnText}>{loading ? 'Saving...' : (hasVehicle ? 'Save Changes' : 'Update Vehicle')}</Text>
            </Pressable>
          </View>
        )}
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
  content: { padding: 20 },
  illustrationBox: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    marginBottom: 24,
    ...SHADOW.sm,
  },
  busIconBg: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  illustrationText: {
    fontSize: 14, color: COLORS.textMuted,
    textAlign: 'center', lineHeight: 20,
  },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: FONT.semi, color: COLORS.text, marginBottom: 8, marginLeft: 4 },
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
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeItem: {
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  typeItemActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeText: { fontSize: 14, fontWeight: FONT.medium, color: COLORS.text },
  typeTextActive: { color: '#fff' },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    padding: 16,
    borderRadius: 16,
    marginTop: 10,
    gap: 12,
  },
  infoText: { flex: 1, fontSize: 13, color: COLORS.green, lineHeight: 18 },
  footer: { padding: 20, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  saveBtn: { backgroundColor: COLORS.primary, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  disabledBtn: { opacity: 0.7 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
  
  /* Registered Card */
  vehicleCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    ...SHADOW.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.green },
  statusText: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.green },
  cardModel: { fontSize: 24, fontWeight: FONT.black, color: COLORS.text },
  cardPlate: { fontSize: 16, color: COLORS.textMuted, marginTop: 4, letterSpacing: 1 },
  cardInfoRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  infoChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.brown50, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  infoChipText: { fontSize: 12, fontWeight: FONT.bold, color: COLORS.textSub },
  cardActions: { flexDirection: 'row', gap: 12, marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  editBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 14, backgroundColor: COLORS.brown50 },
  editBtnText: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.primary },
  deleteBtn: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  cancelEditBtn: { marginTop: 10, paddingVertical: 12, alignItems: 'center' },
  cancelEditText: { color: COLORS.textMuted, fontWeight: FONT.bold },
});
