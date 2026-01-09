import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { getDayName, isToday } from '@/utils/date-utils';

interface DayCellProps {
  date: Date;
  isSelected: boolean;
  taskCount: number;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function DayCell({ date, isSelected, taskCount, onPress }: DayCellProps) {
  const scale = useSharedValue(1);
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');

  const isTodayDate = isToday(date);
  const dayName = getDayName(date);
  const dayNumber = date.getDate();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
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
      style={[
        styles.container,
        animatedStyle,
        isSelected && { backgroundColor: tintColor },
        isTodayDate && !isSelected && styles.todayBorder,
        isTodayDate && !isSelected && { borderColor: tintColor },
      ]}
    >
      <ThemedText
        style={[
          styles.dayName,
          isSelected && { color: backgroundColor },
        ]}
      >
        {dayName}
      </ThemedText>
      <ThemedText
        style={[
          styles.dayNumber,
          isSelected && { color: backgroundColor },
        ]}
        type="defaultSemiBold"
      >
        {dayNumber}
      </ThemedText>
      {taskCount > 0 && (
        <View
          style={[
            styles.dot,
            { backgroundColor: isSelected ? backgroundColor : tintColor },
          ]}
        />
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    marginHorizontal: 2,
    minHeight: 70,
  },
  todayBorder: {
    borderWidth: 2,
  },
  dayName: {
    fontSize: 11,
    marginBottom: 4,
    opacity: 0.7,
  },
  dayNumber: {
    fontSize: 18,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
  },
});
