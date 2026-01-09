import { FlatList, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TaskItem } from './task-item';
import type { Task } from '@/types/task';

interface TaskListProps {
  tasks: Task[];
  onTaskPress: (task: Task) => void;
  onToggleTask: (id: string) => void;
  showDate?: boolean;
  emptyMessage?: string;
}

export function TaskList({
  tasks,
  onTaskPress,
  onToggleTask,
  showDate,
  emptyMessage = 'No tasks',
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <ThemedView style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>{emptyMessage}</ThemedText>
      </ThemedView>
    );
  }

  return (
    <FlatList
      data={tasks}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <TaskItem
          task={item}
          onPress={() => onTaskPress(item)}
          onToggle={() => onToggleTask(item.id)}
          showDate={showDate}
        />
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    opacity: 0.5,
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    marginLeft: 56,
  },
  listContent: {
    flexGrow: 1,
  },
});
