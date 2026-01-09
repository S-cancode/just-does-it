import { useState } from 'react';
import {
  Modal,
  StyleSheet,
  View,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { formatDateKey, parseDate, formatTime } from '@/utils/date-utils';
import type { TaskFormData } from '@/types/task';

interface AddTaskFormProps {
  visible: boolean;
  initialDate: string;
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
}

export function AddTaskForm({
  visible,
  initialDate,
  onSubmit,
  onCancel,
}: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(initialDate);
  const [dueTime, setDueTime] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');

  const resetForm = () => {
    setTitle('');
    setDueDate(initialDate);
    setDueTime(null);
    setNotes('');
  };

  const handleSubmit = () => {
    if (!title.trim()) return;

    onSubmit({
      title: title.trim(),
      dueDate,
      dueTime,
      notes: notes.trim() || null,
    });
    resetForm();
  };

  const handleCancel = () => {
    resetForm();
    onCancel();
  };

  const handleDateChange = (_: unknown, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDueDate(formatDateKey(selectedDate));
    }
  };

  const handleTimeChange = (_: unknown, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const hours = String(selectedTime.getHours()).padStart(2, '0');
      const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
      setDueTime(`${hours}:${minutes}`);
    }
  };

  const clearTime = () => {
    setDueTime(null);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.container, { backgroundColor }]}
      >
        <ThemedView style={styles.header}>
          <Pressable onPress={handleCancel}>
            <ThemedText style={[styles.headerButton, { color: tintColor }]}>
              Cancel
            </ThemedText>
          </Pressable>
          <ThemedText type="subtitle">New Task</ThemedText>
          <Pressable onPress={handleSubmit} disabled={!title.trim()}>
            <ThemedText
              style={[
                styles.headerButton,
                { color: tintColor },
                !title.trim() && styles.disabled,
              ]}
            >
              Add
            </ThemedText>
          </Pressable>
        </ThemedView>

        <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Title</ThemedText>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="What needs to be done?"
              placeholderTextColor="rgba(128, 128, 128, 0.6)"
              style={[styles.input, { color: textColor, borderColor: 'rgba(128, 128, 128, 0.3)' }]}
              autoFocus
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Date</ThemedText>
            <Pressable
              onPress={() => setShowDatePicker(true)}
              style={[styles.pickerButton, { borderColor: 'rgba(128, 128, 128, 0.3)' }]}
            >
              <ThemedText>{dueDate}</ThemedText>
            </Pressable>
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Time (optional)</ThemedText>
            <View style={styles.timeRow}>
              <Pressable
                onPress={() => setShowTimePicker(true)}
                style={[styles.pickerButton, styles.timeButton, { borderColor: 'rgba(128, 128, 128, 0.3)' }]}
              >
                <ThemedText>
                  {dueTime ? formatTime(dueTime) : 'Set time'}
                </ThemedText>
              </Pressable>
              {dueTime && (
                <Pressable onPress={clearTime} style={styles.clearButton}>
                  <ThemedText style={{ color: tintColor }}>Clear</ThemedText>
                </Pressable>
              )}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Notes (optional)</ThemedText>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any additional details..."
              placeholderTextColor="rgba(128, 128, 128, 0.6)"
              style={[
                styles.input,
                styles.notesInput,
                { color: textColor, borderColor: 'rgba(128, 128, 128, 0.3)' },
              ]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>

        {showDatePicker && (
          <DateTimePicker
            value={parseDate(dueDate)}
            mode="date"
            display="spinner"
            onChange={handleDateChange}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={dueTime ? new Date(`2000-01-01T${dueTime}:00`) : new Date()}
            mode="time"
            display="spinner"
            onChange={handleTimeChange}
          />
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  headerButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  disabled: {
    opacity: 0.4,
  },
  form: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    opacity: 0.7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  notesInput: {
    minHeight: 100,
  },
  pickerButton: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeButton: {
    flex: 1,
  },
  clearButton: {
    padding: 12,
  },
});
