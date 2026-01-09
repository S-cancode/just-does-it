import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { getMonthYear } from '@/utils/date-utils';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface WeekNavigatorProps {
  currentWeekStart: Date;
  onNavigate: (direction: 'prev' | 'next') => void;
  onGoToToday: () => void;
}

export function WeekNavigator({
  currentWeekStart,
  onNavigate,
  onGoToToday,
}: WeekNavigatorProps) {
  const tintColor = useThemeColor({}, 'tint');

  const handlePrev = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onNavigate('prev');
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onNavigate('next');
  };

  const handleToday = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onGoToToday();
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.navigation}>
        <Pressable onPress={handlePrev} style={styles.navButton}>
          <IconSymbol name="chevron.left" size={24} color={tintColor} />
        </Pressable>

        <ThemedText type="subtitle" style={styles.monthYear}>
          {getMonthYear(currentWeekStart)}
        </ThemedText>

        <Pressable onPress={handleNext} style={styles.navButton}>
          <IconSymbol name="chevron.right" size={24} color={tintColor} />
        </Pressable>
      </View>

      <Pressable onPress={handleToday} style={styles.todayButton}>
        <ThemedText style={[styles.todayText, { color: tintColor }]}>
          Today
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  navButton: {
    padding: 8,
  },
  monthYear: {
    minWidth: 140,
    textAlign: 'center',
  },
  todayButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  todayText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
