import { supabase } from './supabase';
import type { Task, TaskFormData } from '@/types/task';

// Database schema uses snake_case
interface SupabaseTask {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  due_date: string;
  due_time: string | null;
  status: 'pending' | 'done';
  created_at: string;
  updated_at: string;
}

// Transform database row to frontend Task
function fromSupabaseTask(row: SupabaseTask): Task {
  return {
    id: row.id,
    title: row.title,
    dueDate: row.due_date,
    dueTime: row.due_time,
    status: row.status,
    notes: row.notes,
    notificationIds: null, // Notifications are local-only
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Transform frontend data to database format
function toSupabaseInsert(userId: string, data: TaskFormData) {
  return {
    user_id: userId,
    title: data.title,
    notes: data.notes,
    due_date: data.dueDate,
    due_time: data.dueTime,
    status: 'pending' as const,
  };
}

function toSupabaseUpdate(data: Partial<Task>) {
  const update: Record<string, unknown> = {};

  if (data.title !== undefined) update.title = data.title;
  if (data.notes !== undefined) update.notes = data.notes;
  if (data.dueDate !== undefined) update.due_date = data.dueDate;
  if (data.dueTime !== undefined) update.due_time = data.dueTime;
  if (data.status !== undefined) update.status = data.status;

  return update;
}

// =============================================================================
// CRUD Operations
// =============================================================================

export async function fetchTasks(userId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true })
    .order('due_time', { ascending: true, nullsFirst: false });

  if (error) {
    console.error('Error fetching tasks:', error);
    throw error;
  }

  return (data as SupabaseTask[]).map(fromSupabaseTask);
}

export async function createTask(userId: string, data: TaskFormData): Promise<Task> {
  const { data: row, error } = await supabase
    .from('tasks')
    .insert(toSupabaseInsert(userId, data))
    .select()
    .single();

  if (error) {
    console.error('Error creating task:', error);
    throw error;
  }

  return fromSupabaseTask(row as SupabaseTask);
}

export async function updateTask(taskId: string, data: Partial<Task>): Promise<Task> {
  const { data: row, error } = await supabase
    .from('tasks')
    .update(toSupabaseUpdate(data))
    .eq('id', taskId)
    .select()
    .single();

  if (error) {
    console.error('Error updating task:', error);
    throw error;
  }

  return fromSupabaseTask(row as SupabaseTask);
}

export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);

  if (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
}

export async function toggleTaskStatus(
  taskId: string,
  status: 'pending' | 'done'
): Promise<Task> {
  return updateTask(taskId, { status });
}
