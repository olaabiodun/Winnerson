import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONT } from '@/constants/theme';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface TimePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (time: string) => void;
  initialTime?: string;
}

export function TimePickerModal({ visible, onClose, onSelect, initialTime }: TimePickerModalProps) {
  const [hour, setHour] = useState('08');
  const [minute, setMinute] = useState('00');
  const [period, setPeriod] = useState('AM');

  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const minutes = ['00', '15', '30', '45'];

  const handleConfirm = () => {
    onSelect(`${hour}:${minute} ${period}`);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={s.overlay} onPress={onClose} />
      <Animated.View entering={FadeInUp} style={s.sheet}>
        <View style={s.header}>
          <Text style={s.title}>Select Time</Text>
          <Pressable onPress={onClose} style={s.closeBtn}>
            <MaterialCommunityIcons name="close" size={20} color={COLORS.text} />
          </Pressable>
        </View>

        <View style={s.pickerContainer}>
          {/* Hour Column */}
          <View style={s.column}>
            <Text style={s.columnLabel}>HOUR</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
              {hours.map(h => (
                <Pressable
                  key={h}
                  onPress={() => setHour(h)}
                  style={[s.item, hour === h && s.itemActive]}
                >
                  <Text style={[s.itemText, hour === h && s.itemTextActive]}>{h}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <Text style={s.separator}>:</Text>

          {/* Minute Column */}
          <View style={s.column}>
            <Text style={s.columnLabel}>MIN</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
              {minutes.map(m => (
                <Pressable
                  key={m}
                  onPress={() => setMinute(m)}
                  style={[s.item, minute === m && s.itemActive]}
                >
                  <Text style={[s.itemText, minute === m && s.itemTextActive]}>{m}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Period Column */}
          <View style={[s.column, { flex: 0.8 }]}>
            <Text style={s.columnLabel}>AM/PM</Text>
            <View style={s.periodContainer}>
              {['AM', 'PM'].map(p => (
                <Pressable
                  key={p}
                  onPress={() => setPeriod(p)}
                  style={[s.periodBtn, period === p && s.periodBtnActive]}
                >
                  <Text style={[s.periodText, period === p && s.periodTextActive]}>{p}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View style={s.preview}>
          <Text style={s.previewLabel}>Departure set to</Text>
          <Text style={s.previewTime}>{hour}:{minute} {period}</Text>
        </View>

        <Pressable style={s.confirmBtn} onPress={handleConfirm}>
          <Text style={s.confirmText}>Confirm Time</Text>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: FONT.bold, color: COLORS.text },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.brown50, justifyContent: 'center', alignItems: 'center' },
  pickerContainer: { flexDirection: 'row', height: 200, gap: 12, marginBottom: 24 },
  column: { flex: 1, backgroundColor: COLORS.brown50, borderRadius: 16, overflow: 'hidden' },
  columnLabel: { fontSize: 9, fontWeight: FONT.bold, color: COLORS.textMuted, textAlign: 'center', paddingVertical: 8, letterSpacing: 1 },
  scrollContent: { paddingHorizontal: 8, paddingBottom: 20 },
  item: { height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 10, marginBottom: 4 },
  itemActive: { backgroundColor: COLORS.primary },
  itemText: { fontSize: 16, fontWeight: FONT.medium, color: COLORS.text },
  itemTextActive: { color: '#fff', fontWeight: FONT.bold },
  separator: { fontSize: 24, fontWeight: FONT.bold, color: COLORS.text, alignSelf: 'center', marginTop: 20 },
  periodContainer: { flex: 1, padding: 8, gap: 8 },
  periodBtn: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border },
  periodBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  periodText: { fontSize: 14, fontWeight: FONT.bold, color: COLORS.textMuted },
  periodTextActive: { color: '#fff' },
  preview: { alignItems: 'center', marginBottom: 24, paddingVertical: 16, backgroundColor: COLORS.brown50, borderRadius: 16 },
  previewLabel: { fontSize: 11, color: COLORS.textMuted, marginBottom: 4 },
  previewTime: { fontSize: 24, fontWeight: FONT.black, color: COLORS.primary },
  confirmBtn: { backgroundColor: COLORS.primary, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  confirmText: { color: '#fff', fontSize: 16, fontWeight: FONT.bold },
});
