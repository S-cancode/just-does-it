const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  // Monday = 1, so we calculate offset from Monday
  const diff = day === 0 ? -6 : 1 - day; // Sunday needs to go back 6 days
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getWeekDates(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    return date;
  });
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return formatDateKey(date) === formatDateKey(today);
}

export function isSameDay(date1: Date, date2: Date): boolean {
  return formatDateKey(date1) === formatDateKey(date2);
}

export function getDayName(date: Date): string {
  const dayIndex = (date.getDay() + 6) % 7; // Convert Sun=0 to Mon=0
  return DAYS[dayIndex];
}

export function getMonthYear(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDisplayDate(dateKey: string): string {
  const date = parseDate(dateKey);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (formatDateKey(date) === formatDateKey(today)) {
    return 'Today';
  }
  if (formatDateKey(date) === formatDateKey(tomorrow)) {
    return 'Tomorrow';
  }

  return `${getDayName(date)}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Sort tasks chronologically by due date/time.
 * Primary: dueDate ascending (tasks without dueDate go last)
 * Secondary: dueTime ascending (tasks without dueTime go after those with time)
 * Tertiary: createdAt ascending (stable sort tie-breaker)
 */
export function sortTasksChronologically<T extends { dueDate: string; dueTime: string | null; createdAt: string }>(
  tasks: T[]
): T[] {
  return [...tasks].sort((a, b) => {
    // Primary sort by dueDate
    if (a.dueDate !== b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }

    // Secondary sort by dueTime (tasks with time come before those without)
    if (a.dueTime && b.dueTime) {
      const timeCompare = a.dueTime.localeCompare(b.dueTime);
      if (timeCompare !== 0) return timeCompare;
    } else if (a.dueTime && !b.dueTime) {
      return -1; // a has time, b doesn't - a comes first
    } else if (!a.dueTime && b.dueTime) {
      return 1; // b has time, a doesn't - b comes first
    }

    // Tertiary: tie-break by createdAt for stable sort
    return a.createdAt.localeCompare(b.createdAt);
  });
}
