import { useState, useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { DayCell } from './day-cell';
import { WeekNavigator } from './week-navigator';
import { getWeekStart, getWeekDates, formatDateKey } from '@/utils/date-utils';
import { useTasks } from '@/context/task-context';

interface WeekCalendarProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function WeekCalendar({ selectedDate, onSelectDate }: WeekCalendarProps) {
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    getWeekStart(new Date())
  );
  const { state } = useTasks();

  const weekDates = useMemo(() => getWeekDates(currentWeekStart), [currentWeekStart]);

  const taskCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const task of state.tasks) {
      if (task.status === 'pending') {
        counts[task.dueDate] = (counts[task.dueDate] || 0) + 1;
      }
    }
    return counts;
  }, [state.tasks]);

  const handleNavigate = useCallback((direction: 'prev' | 'next') => {
    setCurrentWeekStart(prev => {
      const newDate = new Date(prev);
      newDate.setDate(prev.getDate() + (direction === 'next' ? 7 : -7));
      return newDate;
    });
  }, []);

  const handleGoToToday = useCallback(() => {
    const today = new Date();
    setCurrentWeekStart(getWeekStart(today));
    onSelectDate(formatDateKey(today));
  }, [onSelectDate]);

  const handleSelectDate = useCallback(
    (date: Date) => {
      onSelectDate(formatDateKey(date));
    },
    [onSelectDate]
  );

  return (
    <ThemedView style={styles.container}>
      <WeekNavigator
        currentWeekStart={currentWeekStart}
        onNavigate={handleNavigate}
        onGoToToday={handleGoToToday}
      />
      <View style={styles.weekRow}>
        {weekDates.map(date => {
          const dateKey = formatDateKey(date);
          return (
            <DayCell
              key={dateKey}
              date={date}
              isSelected={dateKey === selectedDate}
              taskCount={taskCounts[dateKey] || 0}
              onPress={() => handleSelectDate(date)}
            />
          );
        })}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 8,
  },
  weekRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
});
