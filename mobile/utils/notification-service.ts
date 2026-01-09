import * as Notifications from 'expo-notifications';
import type { Task, NotificationIds } from '@/types/task';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let permissionRequested = false;

export async function requestNotificationPermissions(): Promise<boolean> {
  if (permissionRequested) {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  if (existingStatus === 'granted') {
    permissionRequested = true;
    return true;
  }

  const { status } = await Notifications.requestPermissionsAsync();
  permissionRequested = true;
  return status === 'granted';
}

export async function scheduleTaskNotifications(task: Task): Promise<NotificationIds | null> {
  if (!task.dueTime) {
    return null;
  }

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return null;
  }

  const [year, month, day] = task.dueDate.split('-').map(Number);
  const [hours, minutes] = task.dueTime.split(':').map(Number);

  const dueDate = new Date(year, month - 1, day, hours, minutes);
  const earlyDate = new Date(dueDate.getTime() - 15 * 60 * 1000); // 15 min before
  const now = new Date();

  let earlyId: string | undefined;
  let dueId: string;

  // Schedule 15-min early notification if it's still in the future
  if (earlyDate > now) {
    earlyId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task Coming Up',
        body: `"${task.title}" is due in 15 minutes`,
        data: { taskId: task.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: earlyDate,
      },
    });
  }

  // Schedule at-due-time notification if it's still in the future
  if (dueDate > now) {
    dueId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task Due Now',
        body: task.title,
        data: { taskId: task.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: dueDate,
      },
    });
  } else {
    return null; // Task is already past due
  }

  return { earlyId: earlyId ?? '', dueId };
}

export async function cancelTaskNotifications(notificationIds: NotificationIds | null): Promise<void> {
  if (!notificationIds) return;

  try {
    if (notificationIds.earlyId) {
      await Notifications.cancelScheduledNotificationAsync(notificationIds.earlyId);
    }
    if (notificationIds.dueId) {
      await Notifications.cancelScheduledNotificationAsync(notificationIds.dueId);
    }
  } catch (error) {
    console.error('Failed to cancel notifications:', error);
  }
}

export function setupNotificationResponseHandler(
  onNotificationPress: (taskId: string) => void
) {
  const subscription = Notifications.addNotificationResponseReceivedListener(response => {
    const taskId = response.notification.request.content.data?.taskId as string | undefined;
    if (taskId) {
      onNotificationPress(taskId);
    }
  });

  return () => subscription.remove();
}
