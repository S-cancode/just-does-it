export type TaskStatus = 'pending' | 'done';

export interface NotificationIds {
  earlyId: string;  // 15-min early reminder
  dueId: string;    // At due time
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;                    // YYYY-MM-DD
  dueTime: string | null;             // HH:MM or null (no notification if null)
  status: TaskStatus;
  notes: string | null;
  notificationIds: NotificationIds | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormData {
  title: string;
  dueDate: string;
  dueTime: string | null;
  notes: string | null;
}

export interface AIHelpSection {
  id: string;
  type: 'checklist' | 'steps' | 'call-script' | 'email-template';
  title: string;
  content: string | null;
  isLoading: boolean;
}
