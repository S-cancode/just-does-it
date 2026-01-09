import { useState } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AIHelpPanel } from '@/components/ai/ai-help-panel';
import { useTasks } from '@/context/task-context';
import { useThemeColor } from '@/hooks/use-theme-color';
import { formatDisplayDate, formatTime, parseDate } from '@/utils/date-utils';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getTaskById, updateTask, deleteTask, completeTask, restoreTask } = useTasks();

  const [isEditing, setIsEditing] = useState(false);
  const [showAIHelp, setShowAIHelp] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [editTitle, setEditTitle] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editDueTime, setEditDueTime] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');

  const task = getTaskById(id);
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');

  if (!task) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Task not found</ThemedText>
      </ThemedView>
    );
  }

  const startEditing = () => {
    setEditTitle(task.title);
    setEditDueDate(task.dueDate);
    setEditDueTime(task.dueTime);
    setEditNotes(task.notes || '');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const saveEdits = async () => {
    if (!editTitle.trim()) return;

    await updateTask({
      ...task,
      title: editTitle.trim(),
      dueDate: editDueDate,
      dueTime: editDueTime,
      notes: editNotes.trim() || null,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTask(task.id);
            router.back();
          },
        },
      ]
    );
  };

  const handleToggleStatus = async () => {
    if (task.status === 'pending') {
      await completeTask(task.id);
    } else {
      await restoreTask(task.id);
    }
  };

  const handleDateChange = (_: unknown, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      setEditDueDate(`${year}-${month}-${day}`);
    }
  };

  const handleTimeChange = (_: unknown, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const hours = String(selectedTime.getHours()).padStart(2, '0');
      const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
      setEditDueTime(`${hours}:${minutes}`);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: isEditing ? 'Edit Task' : 'Task Details',
          headerRight: () =>
            isEditing ? (
              <Pressable onPress={saveEdits}>
                <ThemedText style={{ color: tintColor, fontWeight: '600' }}>
                  Save
                </ThemedText>
              </Pressable>
            ) : (
              <Pressable onPress={startEditing}>
                <ThemedText style={{ color: tintColor }}>Edit</ThemedText>
              </Pressable>
            ),
          headerLeft: () =>
            isEditing ? (
              <Pressable onPress={cancelEditing}>
                <ThemedText style={{ color: tintColor }}>Cancel</ThemedText>
              </Pressable>
            ) : undefined,
        }}
      />

      <ScrollView style={[styles.container, { backgroundColor }]}>
        {isEditing ? (
          <View style={styles.editForm}>
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Title</ThemedText>
              <TextInput
                value={editTitle}
                onChangeText={setEditTitle}
                style={[styles.input, { color: textColor, borderColor: 'rgba(128, 128, 128, 0.3)' }]}
                placeholder="Task title"
                placeholderTextColor="rgba(128, 128, 128, 0.6)"
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Date</ThemedText>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={[styles.pickerButton, { borderColor: 'rgba(128, 128, 128, 0.3)' }]}
              >
                <ThemedText>{editDueDate}</ThemedText>
              </Pressable>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Time</ThemedText>
              <View style={styles.timeRow}>
                <Pressable
                  onPress={() => setShowTimePicker(true)}
                  style={[styles.pickerButton, styles.timeButton, { borderColor: 'rgba(128, 128, 128, 0.3)' }]}
                >
                  <ThemedText>
                    {editDueTime ? formatTime(editDueTime) : 'No time set'}
                  </ThemedText>
                </Pressable>
                {editDueTime && (
                  <Pressable onPress={() => setEditDueTime(null)} style={styles.clearButton}>
                    <ThemedText style={{ color: tintColor }}>Clear</ThemedText>
                  </Pressable>
                )}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Notes</ThemedText>
              <TextInput
                value={editNotes}
                onChangeText={setEditNotes}
                style={[styles.input, styles.notesInput, { color: textColor, borderColor: 'rgba(128, 128, 128, 0.3)' }]}
                placeholder="Add notes..."
                placeholderTextColor="rgba(128, 128, 128, 0.6)"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>
        ) : (
          <>
            <ThemedView style={styles.section}>
              <View style={styles.titleRow}>
                <Pressable onPress={handleToggleStatus} style={styles.statusButton}>
                  <IconSymbol
                    name={task.status === 'done' ? 'checkmark.circle.fill' : 'circle'}
                    size={28}
                    color={task.status === 'done' ? tintColor : textColor}
                  />
                </Pressable>
                <ThemedText type="title" style={styles.title}>
                  {task.title}
                </ThemedText>
              </View>

              {task.status === 'done' && (
                <View style={[styles.statusBadge, { backgroundColor: tintColor }]}>
                  <ThemedText style={[styles.statusText, { color: backgroundColor }]}>
                    Completed
                  </ThemedText>
                </View>
              )}
            </ThemedView>

            <ThemedView style={styles.section}>
              <View style={styles.detailRow}>
                <IconSymbol name="calendar" size={20} color={textColor} />
                <ThemedText style={styles.detailText}>
                  {formatDisplayDate(task.dueDate)}
                </ThemedText>
              </View>

              {task.dueTime && (
                <View style={styles.detailRow}>
                  <IconSymbol name="clock.fill" size={20} color={textColor} />
                  <ThemedText style={styles.detailText}>
                    {formatTime(task.dueTime)}
                  </ThemedText>
                </View>
              )}
            </ThemedView>

            {task.notes && (
              <ThemedView style={styles.section}>
                <ThemedText style={styles.sectionTitle}>Notes</ThemedText>
                <ThemedText style={styles.notes}>{task.notes}</ThemedText>
              </ThemedView>
            )}

            <ThemedView style={styles.section}>
              <Pressable
                onPress={() => setShowAIHelp(true)}
                style={[styles.aiButton, { borderColor: tintColor }]}
              >
                <IconSymbol name="sparkles" size={20} color={tintColor} />
                <ThemedText style={[styles.aiButtonText, { color: tintColor }]}>
                  AI Help
                </ThemedText>
              </Pressable>
            </ThemedView>

            <ThemedView style={styles.section}>
              <Pressable onPress={handleDelete} style={styles.deleteButton}>
                <IconSymbol name="trash" size={20} color="#ff4444" />
                <ThemedText style={styles.deleteText}>Delete Task</ThemedText>
              </Pressable>
            </ThemedView>
          </>
        )}
      </ScrollView>

      {showDatePicker && (
        <DateTimePicker
          value={parseDate(editDueDate)}
          mode="date"
          display="spinner"
          onChange={handleDateChange}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={editDueTime ? new Date(`2000-01-01T${editDueTime}:00`) : new Date()}
          mode="time"
          display="spinner"
          onChange={handleTimeChange}
        />
      )}

      <AIHelpPanel
        task={task}
        visible={showAIHelp}
        onClose={() => setShowAIHelp(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  statusButton: {
    marginTop: 4,
  },
  title: {
    flex: 1,
    fontSize: 24,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 12,
    marginLeft: 40,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  detailText: {
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  notes: {
    fontSize: 15,
    lineHeight: 22,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
  },
  aiButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  deleteText: {
    color: '#ff4444',
    fontSize: 16,
  },
  editForm: {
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
