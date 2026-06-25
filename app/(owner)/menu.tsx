import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  FlatList, Modal, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View, Image, ScrollView, KeyboardAvoidingView, Alert
} from 'react-native';
import Animated, { FadeInDown, FadeInUp, Layout } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import { api } from '@/lib/api';

const A = COLORS.primary; // Rebranded Brown accent

import * as ImagePicker from 'expo-image-picker';

const CATEGORIES = ['All', 'Rice', 'Soups', 'Snacks', 'Sides'];

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const { menuItems, addMenuItem, toggleItemAvailability } = useApp();
  
  const [selectedCat, setSelectedCat] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  
  // New Item States
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState('Rice');
  const [newImage, setNewImage] = useState<string | null>(null);
  const [options, setOptions] = useState<{ id: string; name: string; price: number }[]>([]);
  const [optName, setOptName] = useState('');
  const [optPrice, setOptPrice] = useState('');

  const filtered = selectedCat === 'All' ? menuItems : menuItems.filter(i => i.category === selectedCat);

  const addOption = () => {
    if (!optName || !optPrice) return;
    setOptions([...options, { id: Date.now().toString(), name: optName, price: parseFloat(optPrice) }]);
    setOptName('');
    setOptPrice('');
  };

  const removeOption = (id: string) => {
    setOptions(options.filter(o => o.id !== id));
  };

  const handlePickImage = async () => {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need access to your gallery to upload food photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setNewImage(result.assets[0].uri);
    }
  };

  const handleAddItem = async () => {
    if (!newName.trim() || !newPrice.trim()) {
      Alert.alert('Error', 'Please enter a name and price');
      return;
    }
    
    try {
      let finalImageUrl = newImage;
      if (newImage && !newImage.startsWith('http')) {
        const uploadRes = await api.uploadImage(newImage);
        finalImageUrl = uploadRes.url;
      }

      await addMenuItem({
        name: newName.trim(),
        price: parseFloat(newPrice),
        category: newCat,
        description: newDesc.trim(),
        available: true,
        image: finalImageUrl,
        options: options,
      });

      setNewName(''); setNewPrice(''); setNewDesc(''); setNewImage(null); setOptions([]);
      setShowAdd(false);
      Alert.alert('Success', 'Item added to your menu!');
    } catch (e) {
      Alert.alert('Error', 'Failed to add menu item');
    }
  };

  return (
    <View style={s.root}>
      <StatusBar style="dark" />

      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={s.title}>Menu Manager</Text>
          <Text style={s.subtitle}>{menuItems.length} items · {menuItems.filter(i => i.available).length} available</Text>
        </View>
        <Pressable style={s.addBtn} onPress={() => setShowAdd(true)}>
          <MaterialCommunityIcons name="plus" size={18} color="#fff" />
          <Text style={s.addBtnText}>Add Dish</Text>
        </Pressable>
      </View>

      {/* Category filter */}
      <View style={s.catRow}>
        {CATEGORIES.map(c => (
          <Pressable key={c} onPress={() => setSelectedCat(c)} style={[s.catChip, selectedCat === c && s.catChipActive]}>
            <Text style={[s.catText, selectedCat === c && s.catTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: 14, paddingBottom: 100 }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 60)} layout={Layout.springify()} style={[s.card, !item.available && s.cardDisabled]}>
            <Image 
              source={item.image || { uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200' }} 
              style={s.itemThumb} 
            />
            <View style={s.cardLeft}>
              <View style={[s.catBadge, { backgroundColor: item.available ? A + '14' : '#F3F4F6' }]}>
                <Text style={[s.catBadgeText, { color: item.available ? A : COLORS.textMuted }]}>{item.category}</Text>
              </View>
              <Text style={s.itemName}>{item.name}</Text>
              <Text style={s.itemPrice}>₦{item.price.toLocaleString()}</Text>
              {item.options && item.options.length > 0 && (
                <Text style={s.addonCount}>{item.options.length} customizations</Text>
              )}
            </View>
            <View style={s.cardRight}>
              <Switch
                value={item.available}
                onValueChange={() => toggleItemAvailability(item.id)}
                trackColor={{ false: COLORS.border, true: A + '60' }}
                thumbColor={item.available ? A : '#ccc'}
              />
              <Text style={[s.availText, { color: item.available ? A : COLORS.red }]}>
                {item.available ? 'Active' : 'Off'}
              </Text>
            </View>
          </Animated.View>
        )}
      />

      {/* Add Item Modal */}
      <Modal visible={showAdd} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={s.modalOverlay}>
            <View style={[s.modalContent, { maxHeight: '90%' }]}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>Add Menu Item</Text>
                <Pressable onPress={() => setShowAdd(false)}>
                  <MaterialCommunityIcons name="close" size={24} color={COLORS.textMuted} />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Image Picker */}
                <Pressable style={s.imagePicker} onPress={handlePickImage}>
                  {newImage ? (
                    <Image source={{ uri: newImage }} style={s.pickedImage} />
                  ) : (
                    <View style={s.pickerPlaceholder}>
                      <MaterialCommunityIcons name="camera-plus" size={32} color={COLORS.textMuted} />
                      <Text style={s.pickerText}>Select Photo</Text>
                    </View>
                  )}
                </Pressable>

                <View style={s.inputGroup}>
                  <Text style={s.inputLabel}>Item Name</Text>
                  <TextInput style={s.input} value={newName} onChangeText={setNewName} placeholder="e.g. Jollof Rice" />
                </View>
                
                <View style={s.row}>
                  <View style={[s.inputGroup, { flex: 1 }]}>
                    <Text style={s.inputLabel}>Price (₦)</Text>
                    <TextInput style={s.input} value={newPrice} onChangeText={setNewPrice} placeholder="2500" keyboardType="numeric" />
                  </View>
                  <View style={[s.inputGroup, { flex: 1, marginLeft: 12 }]}>
                    <Text style={s.inputLabel}>Category</Text>
                    <TextInput style={s.input} value={newCat} onChangeText={setNewCat} placeholder="Rice" />
                  </View>
                </View>

                <View style={s.inputGroup}>
                  <Text style={s.inputLabel}>Description</Text>
                  <TextInput style={[s.input, { height: 60 }]} value={newDesc} onChangeText={setNewDesc} placeholder="Short description" multiline />
                </View>

                <View style={s.divider} />

                {/* Customizations */}
                <Text style={s.sectionTitle}>Customizations (Add-ons)</Text>
                <View style={s.optRow}>
                  <TextInput style={[s.input, { flex: 2 }]} placeholder="e.g. Extra Egg" value={optName} onChangeText={setOptName} />
                  <TextInput style={[s.input, { flex: 1, marginHorizontal: 8 }]} placeholder="₦" keyboardType="numeric" value={optPrice} onChangeText={setOptPrice} />
                  <Pressable style={s.addOptBtn} onPress={addOption}>
                    <MaterialCommunityIcons name="plus" size={24} color="#fff" />
                  </Pressable>
                </View>

                {options.map(opt => (
                  <View key={opt.id} style={s.optItem}>
                    <Text style={s.optName}>{opt.name}</Text>
                    <Text style={s.optPrice}>+₦{opt.price}</Text>
                    <Pressable onPress={() => removeOption(opt.id)}>
                      <MaterialCommunityIcons name="close-circle" size={20} color={COLORS.red} />
                    </Pressable>
                  </View>
                ))}

                <Pressable style={s.submitBtn} onPress={handleAddItem}>
                  <Text style={s.submitText}>Add to Menu</Text>
                </Pressable>
                <View style={{ height: 40 }} />
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.surface, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  subtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: A, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  addBtnText: { fontSize: 12, fontWeight: FONT.bold, color: '#fff' },

  catRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingVertical: 10 },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  catChipActive: { backgroundColor: A, borderColor: A },
  catText: { fontSize: 12, fontWeight: FONT.semi, color: COLORS.textMuted },
  catTextActive: { color: '#fff' },

  card: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', ...SHADOW.sm },
  cardDisabled: { opacity: 0.5 },
  itemThumb: { width: 60, height: 60, borderRadius: 12, marginRight: 12 },
  cardLeft: { flex: 1, gap: 2 },
  cardRight: { alignItems: 'center', justifyContent: 'center', gap: 4, paddingLeft: 10 },
  catBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  catBadgeText: { fontSize: 9, fontWeight: FONT.bold },
  itemName: { fontSize: 15, fontWeight: FONT.bold, color: COLORS.text },
  itemPrice: { fontSize: 15, fontWeight: FONT.bold, color: A },
  addonCount: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  availText: { fontSize: 10, fontWeight: FONT.bold },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text },

  imagePicker: { width: '100%', height: 160, borderRadius: 20, backgroundColor: COLORS.brown50, borderStyle: 'dashed', borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center', marginBottom: 20, overflow: 'hidden' },
  pickedImage: { width: '100%', height: '100%' },
  pickerPlaceholder: { alignItems: 'center' },
  pickerText: { fontSize: 13, color: COLORS.textMuted, marginTop: 8, fontWeight: FONT.medium },

  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 8 },
  input: { backgroundColor: COLORS.brown50, borderRadius: 14, paddingHorizontal: 16, height: 52, fontSize: 15, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 20 },

  sectionTitle: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.text, marginBottom: 12 },
  optRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  addOptBtn: { width: 52, height: 52, borderRadius: 14, backgroundColor: A, justifyContent: 'center', alignItems: 'center' },
  optItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brown50, padding: 12, borderRadius: 12, marginBottom: 8 },
  optName: { flex: 1, fontSize: 14, fontWeight: FONT.medium, color: COLORS.text },
  optPrice: { fontSize: 14, fontWeight: FONT.bold, color: A, marginRight: 10 },

  submitBtn: { backgroundColor: A, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', marginTop: 20, ...SHADOW.md },
  submitText: { fontSize: 16, fontWeight: FONT.bold, color: '#fff' },
});
