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
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { COLORS, FONT, SHADOW } from '@/constants/theme';
import { api } from '@/lib/api';
import * as ImagePicker from 'expo-image-picker';

export default function RestaurantDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { myRestaurant, updateMyRestaurant } = useApp();

  const [name, setName] = useState(myRestaurant?.name || '');
  const [address, setAddress] = useState(myRestaurant?.address || '');
  const [cuisine, setCuisine] = useState(myRestaurant?.cuisine || '');
  const [image, setImage] = useState<string | null>(myRestaurant?.image || null);
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need access to your gallery to change the restaurant photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !address.trim()) {
      Alert.alert('Error', 'Name and Address are required.');
      return;
    }

    setLoading(true);
    try {
      let finalImageUrl = image;
      if (image && !image.startsWith('http')) {
        const uploadRes = await api.uploadImage(image);
        finalImageUrl = uploadRes.url;
      }

      // We'll use createRestaurant which handles POST /restaurants (which our backend uses for both create and update if not exist)
      // Actually, our backend might need a PUT /restaurants/:id. Let's check.
      await updateMyRestaurant({
        name,
        address,
        cuisine,
        image: finalImageUrl,
      });
      
      Alert.alert('Success', 'Restaurant details updated successfully!');
      router.back();
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Something went wrong');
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
        <Text style={s.headerTitle}>Restaurant Details</Text>
        <Pressable onPress={handleSave} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Text style={s.saveText}>Save</Text>
          )}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        <Pressable style={s.imageSection} onPress={handlePickImage}>
          <Image 
            source={image ? { uri: image } : require('../../assets/images/food.png')} 
            style={s.resImage} 
          />
          <View style={s.imageOverlay}>
            <MaterialCommunityIcons name="camera" size={24} color="#fff" />
            <Text style={s.changePhotoText}>Change Photo</Text>
          </View>
        </Pressable>

        <View style={s.form}>
          <View style={s.inputGroup}>
            <Text style={s.label}>Restaurant Name</Text>
            <TextInput
              style={s.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter restaurant name"
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.label}>Address</Text>
            <TextInput
              style={[s.input, { height: 80, textAlignVertical: 'top', paddingTop: 12 }]}
              value={address}
              onChangeText={setAddress}
              placeholder="Physical address"
              multiline
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.label}>Cuisine Type</Text>
            <TextInput
              style={s.input}
              value={cuisine}
              onChangeText={setCuisine}
              placeholder="e.g. Nigerian, Chinese, Continental"
            />
          </View>

          <View style={s.infoBox}>
            <MaterialCommunityIcons name="information-outline" size={20} color={COLORS.textMuted} />
            <Text style={s.infoText}>
              These details are visible to customers on their app. Make sure your address is accurate for deliveries.
            </Text>
          </View>
        </View>
      </ScrollView>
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
    paddingBottom: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOW.sm,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT.bold, color: COLORS.text },
  saveText: { fontSize: 16, fontWeight: FONT.bold, color: COLORS.primary },
  content: { paddingBottom: 40 },
  imageSection: { width: '100%', height: 200, backgroundColor: COLORS.borderLight, position: 'relative' },
  resImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imageOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: 'rgba(0,0,0,0.3)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  changePhotoText: { color: '#fff', fontSize: 14, fontWeight: FONT.bold, marginTop: 4 },
  form: { padding: 20, gap: 20 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.textSub },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    fontSize: 16,
    color: COLORS.text,
  },
  infoBox: { 
    flexDirection: 'row', 
    backgroundColor: COLORS.brown50, 
    padding: 16, 
    borderRadius: 12, 
    gap: 12, 
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.brown100,
  },
  infoText: { flex: 1, fontSize: 13, color: COLORS.textMuted, lineHeight: 18 },
});
