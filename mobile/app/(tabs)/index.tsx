import { useState, useCallback } from 'react';
import { StyleSheet, Pressable, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { WeekCalendar } from '@/components/calendar/week-calendar';
import { TaskPanel } from '@/components/tasks/task-panel';
import { ListView } from '@/components/tasks/list-view';
import { ViewModeToggle } from '@/components/home/view-mode-toggle';
import { AddTaskForm } from '@/components/tasks/add-task-form';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTasks } from '@/context/task-context';
import { useSettings } from '@/context/settings-context';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Task, TaskFormData } from '@/types/task';

export default function HomeScreen() {
  const router = useRouter();
  const { state, addTask, completeTask, selectDate, getTasksForDate } = useTasks();
  const { viewMode, setViewMode } = useSettings();
  const [showAddForm, setShowAddForm] = useState(false);
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');

  const tasksForSelectedDate = getTasksForDate(state.selectedDate);

  const handleTaskPress = useCallback(
    (task: Task) => {
      router.push(`/task/${task.id}`);
    },
    [router]
  );

  const handleToggleTask = useCallback(
    (id: string) => {
      completeTask(id);
    },
    [completeTask]
  );

  const handleAddTask = useCallback(
    async (data: TaskFormData) => {
      await addTask(data);
      setShowAddForm(false);
    },
    [addTask]
  );

  const handleSelectDate = useCallback(
    (date: string) => {
      selectDate(date);
    },
    [selectDate]
  );

  if (state.isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['top']}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Remind AI</ThemedText>
      </ThemedView>

      <ViewModeToggle mode={viewMode} onChange={setViewMode} />

      <View style={styles.content}>
        {viewMode === 'calendar' ? (
          <>
            <WeekCalendar
              selectedDate={state.selectedDate}
              onSelectDate={handleSelectDate}
            />
            <TaskPanel
              selectedDate={state.selectedDate}
              tasks={tasksForSelectedDate}
              onTaskPress={handleTaskPress}
              onToggleTask={handleToggleTask}
            />
          </>
        ) : (
          <ListView onTaskPress={handleTaskPress} />
        )}
      </View>

      <Pressable
        onPress={() => setShowAddForm(true)}
        style={[styles.fab, { backgroundColor: tintColor }]}
      >
        <IconSymbol name="plus" size={28} color={backgroundColor} />
      </Pressable>

      <AddTaskForm
        visible={showAddForm}
        initialDate={state.selectedDate}
        onSubmit={handleAddTask}
        onCancel={() => setShowAddForm(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  content: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
