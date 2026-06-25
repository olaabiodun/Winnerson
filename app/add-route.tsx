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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import { TimePickerModal } from '@/components/TimePickerModal';

export default function AddRouteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addRoute, userName, user } = useApp();

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [price, setPrice] = useState('');
  const [seats, setSeats] = useState('18');
  const [departure, setDeparture] = useState('08:00 AM');
  const [busType, setBusType] = useState('AC Luxury');
  const [duration, setDuration] = useState('3h 00m');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['AC', 'USB']);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const AMENITIES_OPTIONS = ['AC', 'Wifi', 'USB', 'Toilet', 'TV', 'Charger'];

  const toggleAmenity = (name: string) => {
    setSelectedAmenities(prev => 
      prev.includes(name) ? prev.filter(a => a !== name) : [...prev, name]
    );
  };

  const handleSave = () => {
    if (!from || !to || !price) {
      Alert.alert('Error', 'Please fill in the departure, destination, and price');
      return;
    }

    addRoute({
      driver: {
        _id: (user._id || user.id || 'current-user') as string,
        name: user.name || userName,
      },
      driverName: userName || 'Professional Driver',
      from,
      to,
      price: parseFloat(price),
      seats: parseInt(seats),
      seatsLeft: parseInt(seats),
      departureTime: departure,
      arrivalTime: 'Calculating...', // Simplified
      busType,
      rating: 5.0,
      duration,
      amenities: selectedAmenities,
    });

    Alert.alert('Success', 'Trip scheduled successfully!', [
      { text: 'OK', onPress: () => router.back() }
    ]);
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Schedule New Trip</Text>
        <Pressable onPress={handleSave} style={s.saveBtnHeader}>
          <Text style={s.saveBtnHeaderText}>Schedule</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
          <View style={s.form}>
            <View style={s.inputGroup}>
              <Text style={s.label}>From (Departure)</Text>
              <View style={s.inputWrapper}>
                <MaterialCommunityIcons name="map-marker-outline" size={20} color={COLORS.primary} style={s.inputIcon} />
                <TextInput 
                  style={s.input} 
                  placeholder="e.g. Lagos"
                  value={from}
                  onChangeText={setFrom}
                />
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>To (Destination)</Text>
              <View style={s.inputWrapper}>
                <MaterialCommunityIcons name="map-marker-check" size={20} color={COLORS.green} style={s.inputIcon} />
                <TextInput 
                  style={s.input} 
                  placeholder="e.g. Ibadan"
                  value={to}
                  onChangeText={setTo}
                />
              </View>
            </View>

            <View style={s.row}>
              <View style={[s.inputGroup, { flex: 1 }]}>
                <Text style={s.label}>Price (₦)</Text>
                <TextInput 
                  style={s.input} 
                  placeholder="3500" 
                  keyboardType="numeric"
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
              <View style={[s.inputGroup, { flex: 1, marginLeft: 16 }]}>
                <Text style={s.label}>Seats</Text>
                <TextInput 
                  style={s.input} 
                  placeholder="18"
                  keyboardType="numeric"
                  value={seats}
                  onChangeText={setSeats}
                />
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Departure Time</Text>
              <Pressable style={s.input} onPress={() => setShowTimePicker(true)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <MaterialCommunityIcons name="clock-outline" size={20} color={COLORS.primary} />
                  <Text style={[s.inputText, !departure && { color: COLORS.textMuted }]}>
                    {departure || 'Select Time'}
                  </Text>
                </View>
              </Pressable>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Bus Type</Text>
              <TextInput 
                style={s.input} 
                placeholder="e.g. AC Luxury"
                value={busType}
                onChangeText={setBusType}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Estimated Duration</Text>
              <TextInput 
                style={s.input} 
                placeholder="e.g. 3h 00m"
                value={duration}
                onChangeText={setDuration}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Bus Amenities</Text>
              <View style={s.amenitiesGrid}>
                {AMENITIES_OPTIONS.map(am => (
                  <Pressable 
                    key={am} 
                    onPress={() => toggleAmenity(am)}
                    style={[s.amenityChip, selectedAmenities.includes(am) && s.amenityChipActive]}
                  >
                    <MaterialCommunityIcons 
                      name={selectedAmenities.includes(am) ? 'check-circle' : 'circle-outline'} 
                      size={14} 
                      color={selectedAmenities.includes(am) ? '#fff' : COLORS.textMuted} 
                    />
                    <Text style={[s.amenityChipText, selectedAmenities.includes(am) && s.amenityChipTextActive]}>
                      {am}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <TimePickerModal
        visible={showTimePicker}
        onClose={() => setShowTimePicker(false)}
        onSelect={(time) => setDeparture(time)}
      />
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  saveBtnHeader: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.primary },
  saveBtnHeaderText: { color: '#fff', fontSize: 14, fontWeight: FONT.bold },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text, marginLeft: 4 },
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
  input: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 16,
    color: COLORS.text,
    flex: 1,
    justifyContent: 'center',
  },
  inputText: { fontSize: 16, color: COLORS.text },
  row: { flexDirection: 'row' },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  amenityChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  amenityChipText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: FONT.medium,
  },
  amenityChipTextActive: {
    color: '#fff',
    fontWeight: FONT.bold,
  },
});
