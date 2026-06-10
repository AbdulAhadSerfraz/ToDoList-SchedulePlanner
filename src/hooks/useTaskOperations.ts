import { useCallback } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useGamificationStore } from '../store/gamificationStore';
import { useSettingsStore } from '../store/settingsStore';
import * as Haptics from 'expo-haptics';

export interface UseTaskOperationsResult {
  completeTask: (taskId: string) => Promise<boolean>;
  toggleTaskComplete: (taskId: string) => boolean;
  deleteTask: (taskId: string) => boolean;
  addTask: (taskData: any) => any;
  updateTask: (id: string, updates: any) => boolean;
}

export const useTaskOperations = (): UseTaskOperationsResult => {
  const taskStore = useTaskStore();
  const gamification = useGamificationStore();
  const { hapticFeedback } = useSettingsStore();

  const completeTask = useCallback(async (taskId: string): Promise<boolean> => {
    const task = taskStore.getTaskById(taskId);
    if (!task) return false;

    if (hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const priority = task.priority === 'high' ? 'high' : task.priority === 'medium' ? 'medium' : 'low';
    
    const success = await taskStore.completeTask(taskId);
    if (success) {
      gamification.completeTask(priority);
    }
    
    return success;
  }, [taskStore, gamification, hapticFeedback]);

  const toggleTaskComplete = useCallback((taskId: string): boolean => {
    if (hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    return taskStore.toggleTaskComplete(taskId);
  }, [taskStore, hapticFeedback]);

  const deleteTask = useCallback((taskId: string): boolean => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    return taskStore.deleteTask(taskId);
  }, [taskStore, hapticFeedback]);

  const addTask = useCallback((taskData: any) => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    return taskStore.addTask(taskData);
  }, [taskStore, hapticFeedback]);

  const updateTask = useCallback((id: string, updates: any): boolean => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    return taskStore.updateTask(id, updates);
  }, [taskStore, hapticFeedback]);

  return {
    completeTask,
    toggleTaskComplete,
    deleteTask,
    addTask,
    updateTask,
  };
};

export default useTaskOperations;
