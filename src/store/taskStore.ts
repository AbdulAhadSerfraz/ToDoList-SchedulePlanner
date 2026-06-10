import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TaskFilter, Priority, RepeatType, Category, SubTask } from '../types';
import { generateId } from '../utils/helpers';
import { calculateNextDueDate, generateNextOccurrence } from '../utils/recurrence';
import { validateTasks, validateTask } from '../utils/validation';
import { NotificationService } from '../services/notificationService';
import { AnalyticsService } from '../services';
import dayjs from 'dayjs';

/**
 * Task Store State Interface
 */
interface TaskState {
  // State
  tasks: Task[];
  filter: TaskFilter;
  isLoading: boolean;
  error: string | null;
  isHydrated: boolean;

  // Actions
  addTask: (taskData: Partial<Task>) => Task | null;
  updateTask: (id: string, updates: Partial<Task>) => boolean;
  deleteTask: (id: string) => boolean;
  toggleTaskComplete: (id: string) => boolean;
  completeTask: (id: string) => Promise<boolean>;
  addSubtask: (taskId: string, title: string) => boolean;
  toggleSubtask: (taskId: string, subtaskId: string) => boolean;
  deleteSubtask: (taskId: string, subtaskId: string) => boolean;
  setFilter: (filter: TaskFilter) => void;
  clearCompleted: () => number;
  clearError: () => void;

  // Getters
  getTaskById: (id: string) => Task | undefined;
  getTasksByDate: (date: string) => Task[];
  getTodayTasks: () => Task[];
  getTodayAllTasks: () => Task[];
  getTodayProgress: () => { completed: number; total: number; percentage: number };
  getUpcomingTasks: () => Task[];
  getOverdueTasks: () => Task[];
  getThisWeekTasks: () => Task[];
  getFilteredTasks: () => Task[];
  getOpenTasksByCategory: () => Record<string, Task[]>;
  getTasksByCategory: (category: string) => Task[];

  // Category operations
  moveTasksToCategory: (fromCategory: string, toCategory: string) => number;
  deleteTasksByCategory: (category: string) => number;

  // Notification operations
  scheduleNotification: (taskId: string) => Promise<boolean>;
  cancelNotification: (taskId: string) => Promise<boolean>;
  disableAllReminders: () => Promise<number>;
}

/**
 * Safe state update with error handling
 */
const safeSet = <T>(
  set: (fn: (state: TaskState) => Partial<TaskState>) => void,
  updater: (state: TaskState) => Partial<TaskState> | null,
  errorMessage: string
): boolean => {
  try {
    set((state) => {
      const result = updater(state);
      return result || {};
    });
    return true;
  } catch {
    set(() => ({ error: errorMessage }));
    return false;
  }
};

/**
 * Production-grade Task Store
 * Features:
 * - Data validation on load
 * - Error handling for all operations
 * - Automatic notification management
 * - Safe state updates
 */
export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      // Initial state
      tasks: [],
      filter: {},
      isLoading: false,
      error: null,
      isHydrated: false,

      /**
       * Add a new task
       */
      addTask: (taskData) => {
        try {
          const newTask: Task = {
            id: generateId(),
            title: taskData.title?.trim() || '',
            notes: taskData.notes?.trim() || '',
            category: taskData.category || 'personal',
            dueDate: taskData.dueDate || dayjs().format('YYYY-MM-DD'),
            dueTime: taskData.dueTime,
            reminderEnabled: Boolean(taskData.reminderEnabled),
            reminderId: undefined,
            reminderTime: taskData.reminderTime,
            priority: taskData.priority || 'medium',
            repeat: taskData.repeat || 'none',
            repeatConfig: taskData.repeat && taskData.repeat !== 'none'
              ? { type: taskData.repeat, interval: 1 }
              : null,
            completed: false,
            subtasks: taskData.subtasks || [],
            attachments: taskData.attachments || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          // Validate required fields
          if (!newTask.title) {
            set({ error: 'Task title is required' });
            return null;
          }

          set((state) => ({
            tasks: [newTask, ...state.tasks],
            error: null,
          }));

          // Track analytics
          AnalyticsService.trackEvent('task_created', {
            category: newTask.category,
            priority: newTask.priority,
            has_reminder: newTask.reminderEnabled,
            has_subtasks: newTask.subtasks.length > 0,
          });

          return newTask;
        } catch {
          set({ error: 'Failed to create task' });
          return null;
        }
      },

      /**
       * Update an existing task
       */
      updateTask: (id, updates) => {
        try {
          const task = get().tasks.find((t) => t.id === id);
          if (!task) {
            set({ error: 'Task not found' });
            return false;
          }

          set((state) => ({
            tasks: state.tasks.map((t) =>
              t.id === id
                ? {
                    ...t,
                    ...updates,
                    title: updates.title?.trim() || t.title,
                    notes: updates.notes?.trim() || t.notes,
                    repeatConfig: updates.repeat && updates.repeat !== 'none'
                      ? { type: updates.repeat, interval: 1 }
                      : updates.repeat === 'none'
                        ? null
                        : t.repeatConfig,
                    updatedAt: new Date().toISOString(),
                  }
                : t
            ),
            error: null,
          }));

          return true;
        } catch {
          set({ error: 'Failed to update task' });
          return false;
        }
      },

      /**
       * Delete a task
       */
      deleteTask: (id) => {
        try {
          const task = get().tasks.find((t) => t.id === id);
          if (!task) {
            set({ error: 'Task not found' });
            return false;
          }

          // Cancel any pending notifications
          if (task.reminderId) {
            NotificationService.cancelNotification(task.reminderId).catch(() => {
              // Ignore cancellation errors
            });
          }

          set((state) => ({
            tasks: state.tasks.filter((t) => t.id !== id),
            error: null,
          }));

          // Track analytics
          AnalyticsService.trackEvent('task_deleted', {
            category: task.category,
          });

          return true;
        } catch {
          set({ error: 'Failed to delete task' });
          return false;
        }
      },

      /**
       * Toggle task completion status
       */
      toggleTaskComplete: (id) => {
        try {
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === id
                ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() }
                : task
            ),
            error: null,
          }));

          return true;
        } catch {
          set({ error: 'Failed to update task' });
          return false;
        }
      },

      /**
       * Complete a task and handle recurring tasks
       */
      completeTask: async (id) => {
        try {
          const task = get().getTaskById(id);
          if (!task) {
            set({ error: 'Task not found' });
            return false;
          }

          if (task.completed) {
            return false;
          }

          const shouldGenerateNext = task.repeat !== 'none' && task.repeatConfig !== null;
          let nextTask: Task | null = null;

          // Generate next occurrence for recurring tasks
          if (shouldGenerateNext) {
            try {
              const nextOccurrenceData = generateNextOccurrence(task);
              nextTask = {
                ...nextOccurrenceData,
                id: generateId(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              };

              // Schedule notification for next occurrence
              if (nextTask.reminderEnabled && nextTask.dueTime) {
                const reminderId = await NotificationService.scheduleTaskReminder(
                  nextTask.id,
                  nextTask.title,
                  `Task "${nextTask.title}" is due at ${nextTask.dueTime}`,
                  nextTask.dueDate,
                  nextTask.dueTime
                );
                if (reminderId) {
                  nextTask.reminderId = reminderId;
                }
              }
            } catch {
              // Continue even if next occurrence generation fails
            }
          }

          // Update task state
          set((state) => {
            const updatedTasks = state.tasks.map((t) =>
              t.id === id
                ? { ...t, completed: true, updatedAt: new Date().toISOString() }
                : t
            );

            if (nextTask) {
              return { tasks: [nextTask, ...updatedTasks], error: null };
            }

            return { tasks: updatedTasks, error: null };
          });

          // Cancel notification for completed task
          if (task.reminderId) {
            await NotificationService.cancelNotification(task.reminderId);
          }

          // Track analytics
          AnalyticsService.trackEvent('task_completed', {
            category: task.category,
            priority: task.priority,
            is_recurring: shouldGenerateNext,
            subtask_count: task.subtasks.length,
          });

          return true;
        } catch {
          set({ error: 'Failed to complete task' });
          return false;
        }
      },

      /**
       * Add a subtask
       */
      addSubtask: (taskId, title) => {
        try {
          const trimmedTitle = title.trim();
          if (!trimmedTitle) {
            set({ error: 'Subtask title is required' });
            return false;
          }

          const newSubtask: SubTask = {
            id: generateId(),
            title: trimmedTitle.substring(0, 200),
            completed: false,
          };

          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === taskId
                ? { ...task, subtasks: [...task.subtasks, newSubtask] }
                : task
            ),
            error: null,
          }));

          return true;
        } catch {
          set({ error: 'Failed to add subtask' });
          return false;
        }
      },

      /**
       * Toggle subtask completion
       */
      toggleSubtask: (taskId, subtaskId) => {
        return safeSet(
          set,
          (state) => ({
            tasks: state.tasks.map((task) =>
              task.id === taskId
                ? {
                    ...task,
                    subtasks: task.subtasks.map((subtask) =>
                      subtask.id === subtaskId
                        ? { ...subtask, completed: !subtask.completed }
                        : subtask
                    ),
                  }
                : task
            ),
            error: null,
          }),
          'Failed to update subtask'
        );
      },

      /**
       * Delete a subtask
       */
      deleteSubtask: (taskId, subtaskId) => {
        return safeSet(
          set,
          (state) => ({
            tasks: state.tasks.map((task) =>
              task.id === taskId
                ? {
                    ...task,
                    subtasks: task.subtasks.filter((subtask) => subtask.id !== subtaskId),
                  }
                : task
            ),
            error: null,
          }),
          'Failed to delete subtask'
        );
      },

      /**
       * Set filter for task list
       */
      setFilter: (filter) => {
        set({ filter });
      },

      /**
       * Clear all completed tasks
       */
      clearCompleted: () => {
        try {
          const completedTasks = get().tasks.filter((task) => task.completed);
          
          // Cancel notifications for completed tasks
          completedTasks.forEach((task) => {
            if (task.reminderId) {
              NotificationService.cancelNotification(task.reminderId).catch(() => {
                // Ignore errors
              });
            }
          });

          set((state) => ({
            tasks: state.tasks.filter((task) => !task.completed),
            error: null,
          }));

          return completedTasks.length;
        } catch {
          set({ error: 'Failed to clear completed tasks' });
          return 0;
        }
      },

      /**
       * Clear error state
       */
      clearError: () => {
        set({ error: null });
      },

      // Getters
      getTaskById: (id) => {
        return get().tasks.find((task) => task.id === id);
      },

      getTasksByDate: (date) => {
        return get().tasks.filter((task) => task.dueDate === date);
      },

      getTodayTasks: () => {
        const today = dayjs().format('YYYY-MM-DD');
        return get().tasks.filter(
          (task) => task.dueDate === today && !task.completed
        );
      },

      getTodayAllTasks: () => {
        const today = dayjs().format('YYYY-MM-DD');
        return get().tasks.filter((task) => task.dueDate === today);
      },

      getTodayProgress: () => {
        const today = dayjs().format('YYYY-MM-DD');
        const todayTasks = get().tasks.filter((task) => task.dueDate === today);
        const total = todayTasks.length;
        const completed = todayTasks.filter((task) => task.completed).length;
        const percentage = total > 0 ? Math.min(1, Math.max(0, completed / total)) : 0;
        return { completed, total, percentage };
      },

      getUpcomingTasks: () => {
        const today = dayjs().format('YYYY-MM-DD');
        return get().tasks.filter(
          (task) => task.dueDate > today && !task.completed
        );
      },

      getOverdueTasks: () => {
        const today = dayjs().format('YYYY-MM-DD');
        return get().tasks.filter(
          (task) => task.dueDate < today && !task.completed
        );
      },

      getThisWeekTasks: () => {
        const today = dayjs();
        const startOfWeek = today.startOf('week').format('YYYY-MM-DD');
        const endOfWeek = today.endOf('week').format('YYYY-MM-DD');

        return get().tasks.filter((task) => {
          return task.dueDate >= startOfWeek && task.dueDate <= endOfWeek && !task.completed;
        });
      },

      getFilteredTasks: () => {
        const { tasks, filter } = get();

        return tasks.filter((task) => {
          if (filter.completed !== undefined && task.completed !== filter.completed) {
            return false;
          }

          if (filter.date && task.dueDate !== filter.date) {
            return false;
          }

          if (filter.category && task.category !== filter.category) {
            return false;
          }

          if (filter.priority && task.priority !== filter.priority) {
            return false;
          }

          if (filter.upcoming) {
            const today = dayjs().format('YYYY-MM-DD');
            if (task.dueDate <= today || task.completed) {
              return false;
            }
          }

          return true;
        });
      },

      getOpenTasksByCategory: () => {
        const openTasks = get().tasks.filter((task) => !task.completed);
        const grouped: Record<string, Task[]> = {};

        openTasks.forEach((task) => {
          const category = task.category?.trim() || 'other';
          if (!grouped[category]) {
            grouped[category] = [];
          }
          grouped[category].push(task);
        });

        return grouped;
      },

      getTasksByCategory: (category) => {
        return get().tasks.filter(
          (task) => task.category === category && !task.completed
        );
      },

      moveTasksToCategory: (fromCategory, toCategory) => {
        try {
          const normalizedFrom = fromCategory.toLowerCase().trim();
          const normalizedTo = toCategory.toLowerCase().trim();
          
          let movedCount = 0;
          
          set((state) => ({
            tasks: state.tasks.map((task) => {
              if (task.category.toLowerCase().trim() === normalizedFrom) {
                movedCount++;
                return { ...task, category: normalizedTo, updatedAt: new Date().toISOString() };
              }
              return task;
            }),
            error: null,
          }));

          return movedCount;
        } catch {
          set({ error: 'Failed to move tasks' });
          return 0;
        }
      },

      deleteTasksByCategory: (category) => {
        try {
          const normalizedCategory = category.toLowerCase().trim();
          
          const tasksToDelete = get().tasks.filter(
            (task) => task.category.toLowerCase().trim() === normalizedCategory
          );
          
          // Cancel notifications
          tasksToDelete.forEach((task) => {
            if (task.reminderId) {
              NotificationService.cancelNotification(task.reminderId).catch(() => {
                // Ignore errors
              });
            }
          });

          set((state) => ({
            tasks: state.tasks.filter(
              (task) => task.category.toLowerCase().trim() !== normalizedCategory
            ),
            error: null,
          }));

          return tasksToDelete.length;
        } catch {
          set({ error: 'Failed to delete tasks' });
          return 0;
        }
      },

      scheduleNotification: async (taskId) => {
        try {
          const task = get().tasks.find((t) => t.id === taskId);
          if (!task || !task.dueTime || !task.reminderEnabled || task.completed) {
            return false;
          }

          // Cancel existing notification
          if (task.reminderId) {
            await NotificationService.cancelNotification(task.reminderId);
          }

          // Schedule new notification
          const reminderId = await NotificationService.scheduleTaskReminder(
            taskId,
            task.title,
            `Task "${task.title}" is due at ${task.dueTime}`,
            task.dueDate,
            task.dueTime
          );

          if (reminderId) {
            set((state) => ({
              tasks: state.tasks.map((t) =>
                t.id === taskId ? { ...t, reminderId } : t
              ),
              error: null,
            }));

            // Track analytics
            AnalyticsService.trackEvent('notification_scheduled', {
              task_id: taskId,
            });

            return true;
          }

          return false;
        } catch {
          set({ error: 'Failed to schedule notification' });
          return false;
        }
      },

      cancelNotification: async (taskId) => {
        try {
          const task = get().tasks.find((t) => t.id === taskId);
          if (task?.reminderId) {
            await NotificationService.cancelNotification(task.reminderId);
          }

          set((state) => ({
            tasks: state.tasks.map((t) =>
              t.id === taskId ? { ...t, reminderId: undefined } : t
            ),
            error: null,
          }));

          return true;
        } catch {
          set({ error: 'Failed to cancel notification' });
          return false;
        }
      },

      disableAllReminders: async () => {
        try {
          const allTasks = get().tasks;
          const tasksWithReminders = allTasks.filter((t) => t.reminderId);

          // Cancel all notifications in parallel
          await Promise.all(
            tasksWithReminders.map((t) =>
              t.reminderId
                ? NotificationService.cancelNotification(t.reminderId).catch(() => false)
                : Promise.resolve(false)
            )
          );

          set((state) => ({
            tasks: state.tasks.map((t) => ({
              ...t,
              reminderEnabled: false,
              reminderId: undefined,
            })),
            error: null,
          }));

          return tasksWithReminders.length;
        } catch {
          set({ error: 'Failed to disable reminders' });
          return 0;
        }
      },
    }),
    {
      name: 'task-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        // Validate data after rehydration
        if (state) {
          state.tasks = validateTasks(state.tasks);
          state.isHydrated = true;
          state.error = null;
        }
      },
    }
  )
);

export default useTaskStore;
