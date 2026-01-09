import { useMemo } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TaskList } from './task-list';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useSettings } from '@/context/settings-context';
import { useTasks } from '@/context/task-context';
import { sortTasksChronologically } from '@/utils/date-utils';
import type { Task } from '@/types/task';
import type { ListFilter } from '@/types/settings';

interface ListViewProps {
  onTaskPress: (task: Task) => void;
}

const FILTERS: { key: ListFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'done', label: 'Done' },
];

export function ListView({ onTaskPress }: ListViewProps) {
  const { listFilter, setListFilter } = useSettings();
  const { state, completeTask, restoreTask } = useTasks();
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');

  const filteredTasks = useMemo(() => {
    switch (listFilter) {
      case 'pending':
        return state.tasks.filter(t => t.status === 'pending');
      case 'done':
        return state.tasks.filter(t => t.status === 'done');
      default:
        return state.tasks;
    }
  }, [state.tasks, listFilter]);

  const sortedTasks = useMemo(() => {
    return sortTasksChronologically(filteredTasks);
  }, [filteredTasks]);

  const handleToggle = (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (task?.status === 'pending') {
      completeTask(id);
    } else {
      restoreTask(id);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.filterRow}>
        {FILTERS.map(filter => (
          <Pressable
            key={filter.key}
            onPress={() => setListFilter(filter.key)}
            style={[
              styles.filterButton,
              listFilter === filter.key && { backgroundColor: tintColor },
            ]}
          >
            <ThemedText
              style={[
                styles.filterText,
                listFilter === filter.key && { color: backgroundColor },
              ]}
            >
              {filter.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>
      <View style={styles.listContainer}>
        <TaskList
          tasks={sortedTasks}
          onTaskPress={onTaskPress}
          onToggleTask={handleToggle}
          showDate
          emptyMessage={
            listFilter === 'pending'
              ? 'No pending tasks'
              : listFilter === 'done'
              ? 'No completed tasks'
              : 'No tasks yet'
          }
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
  },
});
