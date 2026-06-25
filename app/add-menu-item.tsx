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
  Image,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';

export default function AddMenuItemScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addMenuItem } = useApp();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Main Dish');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  
  // Customization Options
  const [options, setOptions] = useState<{ id: string; name: string; price: number }[]>([]);
  const [optName, setOptName] = useState('');
  const [optPrice, setOptPrice] = useState('');

  const addOption = () => {
    if (!optName || !optPrice) return;
    setOptions([...options, { id: Date.now().toString(), name: optName, price: parseFloat(optPrice) }]);
    setOptName('');
    setOptPrice('');
  };

  const removeOption = (id: string) => {
    setOptions(options.filter(o => o.id !== id));
  };

  const handleSave = () => {
    if (!name || !price) {
      Alert.alert('Error', 'Please fill in the name and price');
      return;
    }

    addMenuItem({
      name,
      price: parseFloat(price),
      category,
      description,
      available: true,
      image: image ? { uri: image } : null,
      options, // Pass modifiers to context
    });

    Alert.alert('Success', 'Dish added to your menu!', [
      { text: 'OK', onPress: () => router.back() }
    ]);
  };

  const pickImage = () => {
    // Mock image picker
    const mocks = [
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500',
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
      'https://images.unsplash.com/photo-1567620905732-2d1ec7bb7445?w=500',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500'
    ];
    setImage(mocks[Math.floor(Math.random() * mocks.length)]);
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={s.headerTitle}>Add New Dish</Text>
        <Pressable onPress={handleSave} style={s.saveBtnHeader}>
          <Text style={s.saveBtnHeaderText}>Save</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
          {/* Image Picker */}
          <Pressable style={s.imagePicker} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={s.pickedImage} />
            ) : (
              <View style={s.pickerPlaceholder}>
                <MaterialCommunityIcons name="camera-plus-outline" size={32} color={COLORS.textMuted} />
                <Text style={s.pickerText}>Add Food Photo</Text>
              </View>
            )}
          </Pressable>

          <View style={s.form}>
            <View style={s.inputGroup}>
              <Text style={s.label}>Dish Name</Text>
              <TextInput 
                style={s.input} 
                placeholder="e.g. Grilled Salmon Steak"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={s.row}>
              <View style={[s.inputGroup, { flex: 1 }]}>
                <Text style={s.label}>Price (₦)</Text>
                <TextInput 
                  style={s.input} 
                  placeholder="2500" 
                  keyboardType="numeric"
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
              <View style={[s.inputGroup, { flex: 1.5, marginLeft: 16 }]}>
                <Text style={s.label}>Category</Text>
                <TextInput 
                  style={s.input} 
                  placeholder="Main Dish"
                  value={category}
                  onChangeText={setCategory}
                />
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Description</Text>
              <TextInput 
                style={[s.input, { height: 100, textAlignVertical: 'top' }]} 
                placeholder="Tell customers about your dish..." 
                multiline
                value={description}
                onChangeText={setDescription}
              />
            </View>

            <View style={s.divider} />

            {/* Customization Options */}
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Customize Your Meal (Optional)</Text>
              <Text style={s.sectionSub}>Add add-ons like extra cheese, toppings, etc.</Text>
            </View>

            <View style={s.addOptionRow}>
              <TextInput 
                style={[s.input, { flex: 2 }]} 
                placeholder="Option name"
                value={optName}
                onChangeText={setOptName}
              />
              <TextInput 
                style={[s.input, { flex: 1, marginHorizontal: 8 }]} 
                placeholder="₦" 
                keyboardType="numeric"
                value={optPrice}
                onChangeText={setOptPrice}
              />
              <Pressable style={s.addOptBtn} onPress={addOption}>
                <MaterialCommunityIcons name="plus" size={24} color="#fff" />
              </Pressable>
            </View>

            {options.map((opt) => (
              <View key={opt.id} style={s.optionItem}>
                <Text style={s.optionName}>{opt.name}</Text>
                <Text style={s.optionPrice}>+₦{opt.price.toLocaleString()}</Text>
                <Pressable onPress={() => removeOption(opt.id)}>
                  <MaterialCommunityIcons name="close-circle" size={20} color={COLORS.red} />
                </Pressable>
              </View>
            ))}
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  saveBtnHeader: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.primary },
  saveBtnHeaderText: { color: '#fff', fontSize: 14, fontWeight: FONT.bold },
  imagePicker: {
    width: '100%',
    height: 200,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  pickedImage: { width: '100%', height: '100%' },
  pickerPlaceholder: { alignItems: 'center' },
  pickerText: { marginTop: 12, fontSize: 14, color: COLORS.textMuted, fontWeight: FONT.medium },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.text, marginLeft: 4 },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 16,
    color: COLORS.text,
  },
  row: { flexDirection: 'row' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
  sectionHeader: { marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text },
  sectionSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  addOptionRow: { flexDirection: 'row', alignItems: 'center' },
  addOptBtn: { width: 56, height: 56, borderRadius: 16, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brown50,
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  optionName: { flex: 1, fontSize: 14, fontWeight: FONT.medium, color: COLORS.text },
  optionPrice: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.primary, marginRight: 12 },
});
