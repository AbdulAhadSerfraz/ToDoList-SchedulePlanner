import React, { useEffect, useCallback } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationIndependentTree } from '@react-navigation/native';
import RootNavigator from './src/app/navigation/RootNavigator';
import { ErrorBoundary } from './src/app/components/ErrorBoundary';
import { ThemeProvider } from './src/theme';
import { AnalyticsService, MonitoringService } from './src/services';
import { NotificationService } from './src/services/notificationService';
import { useTaskStore } from './src/store/taskStore';
import { useSettingsStore } from './src/store/settingsStore';
import dayjs from 'dayjs';

/**
 * ServiceInitializer Component
 * Initializes analytics and monitoring services on app launch
 */
function ServiceInitializer() {
  useEffect(() => {
    const initializeServices = async () => {
      try {
        // Initialize analytics
        await AnalyticsService.initialize();
        
        // Initialize monitoring
        await MonitoringService.initialize();
        
        // Track app open
        await AnalyticsService.trackEvent('app_opened', {
          timestamp: Date.now(),
        });
        
        MonitoringService.log('App initialized successfully', 'info');
      } catch (error) {
        console.error('Failed to initialize services:', error);
      }
    };

    initializeServices();
  }, []);

  return null;
}

/**
 * NotificationInitializer Component
 * Handles notification permission requests and scheduling for today's tasks
 */
function NotificationInitializer() {
  const { tasks, scheduleNotification } = useTaskStore();
  const { notificationsEnabled, setPermissionStatus } = useSettingsStore();

  // Request permissions on app launch
  useEffect(() => {
    if (!notificationsEnabled) return;

    const initNotifications = async () => {
      try {
        const hasPermission = await NotificationService.requestPermission();
        setPermissionStatus(hasPermission ? 'granted' : 'denied');
        
        if (hasPermission) {
          MonitoringService.log('Notification permission granted', 'info');
        }
      } catch (error) {
        setPermissionStatus('error');
        MonitoringService.recordError(error as Error, {
          component: 'NotificationInitializer',
          action: 'request_permission',
        });
      }
    };

    initNotifications();
  }, [notificationsEnabled, setPermissionStatus]);

  // Schedule notifications for today's tasks
  useEffect(() => {
    if (!notificationsEnabled) return;

    const today = dayjs().format('YYYY-MM-DD');
    const todayTasks = tasks.filter((task) => {
      return (
        task.dueDate === today &&
        task.dueTime &&
        task.reminderEnabled &&
        !task.completed &&
        !task.reminderId
      );
    });

    const schedulePromises = todayTasks.map(async (task) => {
      try {
        await scheduleNotification(task.id);
      } catch (error) {
        MonitoringService.recordError(error as Error, {
          component: 'NotificationInitializer',
          action: 'schedule_notification',
          additionalData: { taskId: task.id },
        });
      }
    });

    Promise.all(schedulePromises);
  }, [tasks, notificationsEnabled, scheduleNotification]);

  return null;
}

/**
 * Main App Component
 * Production-grade app with error handling, analytics, and theme support
 */
export default function App() {
  const handleErrorReset = useCallback(() => {
    // Reset app state if needed after error recovery
    MonitoringService.log('Error boundary reset triggered', 'info');
  }, []);

  return (
    <ErrorBoundary onReset={handleErrorReset}>
      <ThemeProvider>
        <SafeAreaProvider>
          <NavigationIndependentTree>
            <ServiceInitializer />
            <NotificationInitializer />
            <RootNavigator />
          </NavigationIndependentTree>
        </SafeAreaProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
