import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { TaskList } from '@/components/tasks/task-list';
import { useTasks } from '@/context/task-context';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Task } from '@/types/task';

export default function DoneScreen() {
  const router = useRouter();
  const { getDoneTasks, restoreTask } = useTasks();
  const backgroundColor = useThemeColor({}, 'background');

  const doneTasks = getDoneTasks();

  const handleTaskPress = useCallback(
    (task: Task) => {
      router.push(`/task/${task.id}`);
    },
    [router]
  );

  const handleRestore = useCallback(
    (id: string) => {
      restoreTask(id);
    },
    [restoreTask]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['top']}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Done</ThemedText>
        <ThemedText style={styles.subtitle}>
          {doneTasks.length} completed {doneTasks.length === 1 ? 'task' : 'tasks'}
        </ThemedText>
      </ThemedView>

      {doneTasks.length > 0 ? (
        <View style={styles.content}>
          <TaskList
            tasks={doneTasks}
            onTaskPress={handleTaskPress}
            onToggleTask={handleRestore}
            showDate
            emptyMessage="No completed tasks"
          />
        </View>
      ) : (
        <ThemedView style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>
            Completed tasks will appear here
          </ThemedText>
          <ThemedText style={styles.emptyHint}>
            Tap the checkbox on a task to mark it done
          </ThemedText>
        </ThemedView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 14,
    opacity: 0.4,
    textAlign: 'center',
    marginTop: 8,
  },
});
