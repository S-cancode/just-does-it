import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Task } from '@/types/task';
import { formatTime } from '@/utils/date-utils';

interface TaskItemProps {
  task: Task;
  onPress: () => void;
  onToggle: () => void;
  showDate?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TaskItem({ task, onPress, onToggle, showDate }: TaskItemProps) {
  const scale = useSharedValue(1);
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle();
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.container, animatedStyle]}
    >
      <Pressable onPress={handleToggle} style={styles.checkbox}>
        <IconSymbol
          name={task.status === 'done' ? 'checkmark.circle.fill' : 'circle'}
          size={24}
          color={task.status === 'done' ? tintColor : textColor}
        />
      </Pressable>

      <View style={styles.content}>
        <ThemedText numberOfLines={1} style={styles.title}>
          {task.title}
        </ThemedText>
        {(task.dueTime || showDate) && (
          <View style={styles.meta}>
            {task.dueTime && (
              <ThemedText style={styles.time}>
                {formatTime(task.dueTime)}
              </ThemedText>
            )}
            {showDate && (
              <ThemedText style={styles.date}>
                {task.dueDate}
              </ThemedText>
            )}
          </View>
        )}
      </View>

      <IconSymbol name="chevron.right" size={16} color={textColor} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  checkbox: {
    padding: 4,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
  },
  meta: {
    flexDirection: 'row',
    gap: 8,
  },
  time: {
    fontSize: 13,
    opacity: 0.6,
  },
  date: {
    fontSize: 13,
    opacity: 0.6,
  },
});
