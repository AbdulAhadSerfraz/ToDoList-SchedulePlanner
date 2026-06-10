import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

// Extend dayjs with timezone support
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Notification configuration
 * Controls how notifications are displayed
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: false,
  }),
});

/**
 * Notification validation result
 */
interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * NotificationManager - Internal class for managing notification state
 * Maps task IDs to notification IDs
 */
class NotificationManager {
  private static notificationMap: Map<string, string> = new Map();

  static setNotificationId(taskId: string, notificationId: string): void {
    this.notificationMap.set(taskId, notificationId);
  }

  static getNotificationId(taskId: string): string | undefined {
    return this.notificationMap.get(taskId);
  }

  static removeNotificationId(taskId: string): void {
    this.notificationMap.delete(taskId);
  }

  static async cancelByTaskId(taskId: string): Promise<boolean> {
    const notificationId = this.notificationMap.get(taskId);
    if (!notificationId) return false;

    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      this.notificationMap.delete(taskId);
      return true;
    } catch {
      return false;
    }
  }

  static async cancelAll(): Promise<boolean> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      this.notificationMap.clear();
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Production-grade Notification Service
 * Handles all notification scheduling, cancellation, and permission management
 */
export class NotificationService {
  /**
   * Validates notification parameters
   */
  private static validateNotificationParams(
    taskId: string,
    title: string,
    date: string,
    time?: string
  ): ValidationResult {
    if (!taskId || typeof taskId !== 'string') {
      return { isValid: false, error: 'Invalid task ID' };
    }

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return { isValid: false, error: 'Invalid title' };
    }

    if (!date || !/\d{4}-\d{2}-\d{2}/.test(date)) {
      return { isValid: false, error: 'Invalid date format' };
    }

    if (time && !/\d{1,2}:\d{2}/.test(time)) {
      return { isValid: false, error: 'Invalid time format' };
    }

    return { isValid: true };
  }

  /**
   * Validates that the scheduled time is in the future
   */
  private static validateFutureTime(triggerDate: Date): ValidationResult {
    const now = new Date();
    const minScheduledTime = new Date(now.getTime() + 60000); // At least 1 minute in future

    if (triggerDate <= minScheduledTime) {
      return { 
        isValid: false, 
        error: 'Notification time must be at least 1 minute in the future' 
      };
    }

    return { isValid: true };
  }

  /**
   * Request notification permissions
   * Returns true if granted
   */
  static async requestPermission(): Promise<boolean> {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus === 'granted') {
        await this.configureAndroidChannel();
      }

      return finalStatus === 'granted';
    } catch {
      return false;
    }
  }

  /**
   * Check current permission status
   */
  static async checkPermission(): Promise<string> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status;
    } catch {
      return 'undetermined';
    }
  }

  /**
   * Configure Android notification channel
   */
  private static async configureAndroidChannel(): Promise<void> {
    if (Platform.OS !== 'android') return;

    try {
      await Notifications.setNotificationChannelAsync('task-reminders', {
        name: 'Task Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#3b82f6',
        description: 'Notifications for upcoming task reminders',
      });
    } catch {
      // Channel configuration failure is not critical
    }
  }

  /**
   * Schedule a task reminder notification
   * Returns the notification ID if successful, null otherwise
   */
  static async scheduleTaskReminder(
    taskId: string,
    title: string,
    body: string,
    date: string,
    time?: string
  ): Promise<string | null> {
    // Validate inputs
    const validation = this.validateNotificationParams(taskId, title, date, time);
    if (!validation.isValid) {
      return null;
    }

    if (!time) {
      return null;
    }

    try {
      // Parse time
      const [hours, minutes] = time.split(':').map(Number);
      if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return null;
      }

      // Create trigger date in local timezone
      const triggerDate = dayjs(date)
        .hour(hours)
        .minute(minutes)
        .second(0)
        .millisecond(0)
        .toDate();

      // Validate future time
      const timeValidation = this.validateFutureTime(triggerDate);
      if (!timeValidation.isValid) {
        return null;
      }

      // Calculate seconds from now
      const now = new Date();
      const secondsFromNow = Math.floor((triggerDate.getTime() - now.getTime()) / 1000);

      if (secondsFromNow <= 0) {
        return null;
      }

      // Schedule notification
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: title.substring(0, 100), // Limit title length
          body: body.substring(0, 200), // Limit body length
          data: { taskId, type: 'task-reminder' },
          sound: 'default',
          badge: 1,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: secondsFromNow,
        },
      });

      if (notificationId) {
        NotificationManager.setNotificationId(taskId, notificationId);
      }

      return notificationId;
    } catch {
      return null;
    }
  }

  /**
   * Cancel a specific notification by ID
   */
  static async cancelNotification(notificationId: string): Promise<boolean> {
    if (!notificationId) return false;

    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Cancel notification by task ID
   */
  static async cancelNotificationByTaskId(taskId: string): Promise<boolean> {
    if (!taskId) return false;
    return await NotificationManager.cancelByTaskId(taskId);
  }

  /**
   * Cancel all scheduled notifications
   */
  static async cancelAllNotifications(): Promise<boolean> {
    return await NotificationManager.cancelAll();
  }

  /**
   * Get all scheduled notifications
   */
  static async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch {
      return [];
    }
  }

  /**
   * Schedule a task notification (alias for scheduleTaskReminder)
   */
  static async scheduleTaskNotification(
    taskId: string,
    title: string,
    body: string,
    date: string,
    time?: string
  ): Promise<string | null> {
    return this.scheduleTaskReminder(taskId, title, body, date, time);
  }

  /**
   * Legacy method for backward compatibility
   */
  static async requestPermissions(): Promise<boolean> {
    return this.requestPermission();
  }
}

export default NotificationService;
