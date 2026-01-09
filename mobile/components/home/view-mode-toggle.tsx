import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ViewMode } from '@/types/settings';

interface ViewModeToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewModeToggle({ mode, onChange }: ViewModeToggleProps) {
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withTiming(mode === 'calendar' ? 0 : 80, { duration: 200 }),
      },
    ],
  }));

  const handlePress = (newMode: ViewMode) => {
    if (newMode !== mode) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(newMode);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.track, { backgroundColor: 'rgba(128, 128, 128, 0.15)' }]}>
        <Animated.View
          style={[
            styles.indicator,
            { backgroundColor: tintColor },
            indicatorStyle,
          ]}
        />
        <Pressable
          onPress={() => handlePress('calendar')}
          style={styles.option}
        >
          <ThemedText
            style={[
              styles.optionText,
              mode === 'calendar' && { color: backgroundColor, fontWeight: '600' },
            ]}
          >
            Calendar
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => handlePress('list')}
          style={styles.option}
        >
          <ThemedText
            style={[
              styles.optionText,
              mode === 'list' && { color: backgroundColor, fontWeight: '600' },
            ]}
          >
            List
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  track: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 4,
  },
  indicator: {
    position: 'absolute',
    width: 80,
    height: '100%',
    borderRadius: 6,
    top: 4,
    left: 4,
  },
  option: {
    width: 80,
    paddingVertical: 8,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 14,
  },
});
