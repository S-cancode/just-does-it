import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { Task, TaskFormData } from '@/types/task';
import { loadTasks, saveTasks } from '@/utils/storage';
import { generateId, formatDateKey, sortTasksChronologically } from '@/utils/date-utils';
import {
  scheduleTaskNotifications,
  cancelTaskNotifications,
} from '@/utils/notification-service';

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
  | { type: 'TOGGLE_STATUS'; payload: { id: string; notificationIds: null } }
  | { type: 'RESTORE_TASK'; payload: string }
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
    case 'TOGGLE_STATUS':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.payload.id
            ? {
                ...t,
                status: 'done' as const,
                notificationIds: null,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      };
    case 'RESTORE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.payload
            ? { ...t, status: 'pending' as const, updatedAt: new Date().toISOString() }
            : t
        ),
      };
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
  const [state, dispatch] = useReducer(taskReducer, {
    tasks: [],
    selectedDate: formatDateKey(new Date()),
    isLoading: true,
  });

  useEffect(() => {
    loadTasks().then(tasks => {
      dispatch({ type: 'LOAD_TASKS', payload: tasks });
    });
  }, []);

  useEffect(() => {
    if (!state.isLoading) {
      saveTasks(state.tasks);
    }
  }, [state.tasks, state.isLoading]);

  const addTask = useCallback(async (data: TaskFormData): Promise<Task> => {
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId(),
      title: data.title,
      dueDate: data.dueDate,
      dueTime: data.dueTime,
      status: 'pending',
      notes: data.notes,
      notificationIds: null,
      createdAt: now,
      updatedAt: now,
    };

    if (task.dueTime) {
      const notificationIds = await scheduleTaskNotifications(task);
      task.notificationIds = notificationIds;
    }

    dispatch({ type: 'ADD_TASK', payload: task });
    return task;
  }, []);

  const updateTask = useCallback(async (task: Task): Promise<void> => {
    const existingTask = state.tasks.find(t => t.id === task.id);
    if (existingTask?.notificationIds) {
      await cancelTaskNotifications(existingTask.notificationIds);
    }

    const updatedTask = { ...task, updatedAt: new Date().toISOString() };

    if (updatedTask.dueTime && updatedTask.status === 'pending') {
      const notificationIds = await scheduleTaskNotifications(updatedTask);
      updatedTask.notificationIds = notificationIds;
    } else {
      updatedTask.notificationIds = null;
    }

    dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
  }, [state.tasks]);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    const task = state.tasks.find(t => t.id === id);
    if (task?.notificationIds) {
      await cancelTaskNotifications(task.notificationIds);
    }
    dispatch({ type: 'DELETE_TASK', payload: id });
  }, [state.tasks]);

  const completeTask = useCallback(async (id: string): Promise<void> => {
    const task = state.tasks.find(t => t.id === id);
    if (task?.notificationIds) {
      await cancelTaskNotifications(task.notificationIds);
    }
    dispatch({ type: 'TOGGLE_STATUS', payload: { id, notificationIds: null } });
  }, [state.tasks]);

  const restoreTask = useCallback(async (id: string): Promise<void> => {
    dispatch({ type: 'RESTORE_TASK', payload: id });
    // Note: We don't reschedule notifications when restoring
    // User would need to edit the task to set new time if desired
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
