import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import type { Task, TaskFormData } from '@/types/task';
import { formatDateKey, sortTasksChronologically } from '@/utils/date-utils';
import {
  scheduleTaskNotifications,
  cancelTaskNotifications,
} from '@/utils/notification-service';
import { useAuth } from './auth-context';
import * as taskService from '@/services/task-service';

function showError(message: string) {
  Alert.alert('Error', message);
}

interface TaskState {
  tasks: Task[];
  selectedDate: string;
  isLoading: boolean;
}

type TaskAction =
  | { type: 'LOAD_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'SELECT_DATE'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean };

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'LOAD_TASKS':
      return { ...state, tasks: action.payload, isLoading: false };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === action.payload.id ? action.payload : t)),
      };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };
    case 'SELECT_DATE':
      return { ...state, selectedDate: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

interface TaskContextValue {
  state: TaskState;
  addTask: (data: TaskFormData) => Promise<Task>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  restoreTask: (id: string) => Promise<void>;
  selectDate: (date: string) => void;
  getTasksForDate: (date: string) => Task[];
  getPendingTasks: () => Task[];
  getDoneTasks: () => Task[];
  getTaskById: (id: string) => Task | undefined;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(taskReducer, {
    tasks: [],
    selectedDate: formatDateKey(new Date()),
    isLoading: true,
  });

  // Load tasks from Supabase when user is available
  useEffect(() => {
    if (!user) {
      dispatch({ type: 'LOAD_TASKS', payload: [] });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    taskService
      .fetchTasks(user.id)
      .then(tasks => {
        dispatch({ type: 'LOAD_TASKS', payload: tasks });
      })
      .catch(error => {
        console.error('Failed to load tasks:', error);
        dispatch({ type: 'LOAD_TASKS', payload: [] });
      });
  }, [user]);

  const addTask = useCallback(
    async (data: TaskFormData): Promise<Task> => {
      if (!user) throw new Error('User not authenticated');

      try {
        // Create task in database
        const task = await taskService.createTask(user.id, data);

        // Schedule notifications locally if time is set
        if (task.dueTime) {
          const notificationIds = await scheduleTaskNotifications(task);
          task.notificationIds = notificationIds;
        }

        dispatch({ type: 'ADD_TASK', payload: task });
        return task;
      } catch (error) {
        showError('Failed to create task. Please try again.');
        throw error;
      }
    },
    [user]
  );

  const updateTask = useCallback(
    async (task: Task): Promise<void> => {
      try {
        // Cancel existing notifications
        const existingTask = state.tasks.find(t => t.id === task.id);
        if (existingTask?.notificationIds) {
          await cancelTaskNotifications(existingTask.notificationIds);
        }

        // Update task in database
        const updatedTask = await taskService.updateTask(task.id, {
          title: task.title,
          notes: task.notes,
          dueDate: task.dueDate,
          dueTime: task.dueTime,
          status: task.status,
        });

        // Reschedule notifications if needed
        if (updatedTask.dueTime && updatedTask.status === 'pending') {
          const notificationIds = await scheduleTaskNotifications(updatedTask);
          updatedTask.notificationIds = notificationIds;
        }

        dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
      } catch (error) {
        showError('Failed to update task. Please try again.');
        throw error;
      }
    },
    [state.tasks]
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      try {
        // Cancel notifications
        const task = state.tasks.find(t => t.id === id);
        if (task?.notificationIds) {
          await cancelTaskNotifications(task.notificationIds);
        }

        // Delete from database
        await taskService.deleteTask(id);

        dispatch({ type: 'DELETE_TASK', payload: id });
      } catch (error) {
        showError('Failed to delete task. Please try again.');
        throw error;
      }
    },
    [state.tasks]
  );

  const completeTask = useCallback(
    async (id: string): Promise<void> => {
      try {
        // Cancel notifications
        const task = state.tasks.find(t => t.id === id);
        if (task?.notificationIds) {
          await cancelTaskNotifications(task.notificationIds);
        }

        // Update status in database
        const updatedTask = await taskService.toggleTaskStatus(id, 'done');
        updatedTask.notificationIds = null;

        dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
      } catch (error) {
        showError('Failed to complete task. Please try again.');
        throw error;
      }
    },
    [state.tasks]
  );

  const restoreTask = useCallback(async (id: string): Promise<void> => {
    try {
      // Update status in database
      const updatedTask = await taskService.toggleTaskStatus(id, 'pending');

      dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
      // Note: We don't reschedule notifications when restoring
      // User would need to edit the task to set new time if desired
    } catch (error) {
      showError('Failed to restore task. Please try again.');
      throw error;
    }
  }, []);

  const selectDate = useCallback((date: string): void => {
    dispatch({ type: 'SELECT_DATE', payload: date });
  }, []);

  const getTasksForDate = useCallback(
    (date: string): Task[] => {
      const filtered = state.tasks.filter(t => t.dueDate === date && t.status === 'pending');
      return sortTasksChronologically(filtered);
    },
    [state.tasks]
  );

  const getPendingTasks = useCallback((): Task[] => {
    const filtered = state.tasks.filter(t => t.status === 'pending');
    return sortTasksChronologically(filtered);
  }, [state.tasks]);

  const getDoneTasks = useCallback((): Task[] => {
    const filtered = state.tasks.filter(t => t.status === 'done');
    return sortTasksChronologically(filtered);
  }, [state.tasks]);

  const getTaskById = useCallback(
    (id: string): Task | undefined => {
      return state.tasks.find(t => t.id === id);
    },
    [state.tasks]
  );

  const value: TaskContextValue = {
    state,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    restoreTask,
    selectDate,
    getTasksForDate,
    getPendingTasks,
    getDoneTasks,
    getTaskById,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
