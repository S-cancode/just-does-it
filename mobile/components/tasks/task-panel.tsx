import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TaskList } from './task-list';
import { formatDisplayDate } from '@/utils/date-utils';
import type { Task } from '@/types/task';

interface TaskPanelProps {
  selectedDate: string;
  tasks: Task[];
  onTaskPress: (task: Task) => void;
  onToggleTask: (id: string) => void;
}

export function TaskPanel({
  selectedDate,
  tasks,
  onTaskPress,
  onToggleTask,
}: TaskPanelProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(1, { duration: 200 }),
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <ThemedView style={styles.header}>
        <ThemedText type="subtitle">{formatDisplayDate(selectedDate)}</ThemedText>
        <ThemedText style={styles.count}>
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </ThemedText>
      </ThemedView>
      <View style={styles.listContainer}>
        <TaskList
          tasks={tasks}
          onTaskPress={onTaskPress}
          onToggleTask={onToggleTask}
          emptyMessage="No tasks for this day"
        />
      </View>
    </Animated.View>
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  count: {
    fontSize: 13,
    opacity: 0.6,
  },
  listContainer: {
    flex: 1,
  },
});
