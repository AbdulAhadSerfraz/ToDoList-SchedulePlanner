import { Platform } from 'react-native';
import AnalyticsService from './AnalyticsService';

// Dynamic import to handle cases where Firebase isn't available
let crashlytics: any = null;
let isFirebaseAvailable = false;

try {
  // Only import if not in Expo Go or web
  const rnfbCrashlytics = require('@react-native-firebase/crashlytics');
  crashlytics = rnfbCrashlytics.default;
  isFirebaseAvailable = true;
} catch (error) {
  console.warn('[Monitoring] Firebase Crashlytics not available. Using fallback logging.');
  isFirebaseAvailable = false;
}

const IS_PRODUCTION = !__DEV__;

type ErrorSeverity = 'fatal' | 'error' | 'warning';

type ErrorContext = {
  screen?: string;
  action?: string;
  component?: string;
  userAction?: string;
  timestamp?: string;
  additionalData?: Record<string, string | number | boolean>;
};

type ErrorRecord = {
  error: Error;
  severity: ErrorSeverity;
  context: ErrorContext;
  timestamp: string;
};

class MonitoringServiceClass {
  private userId: string | null = null;
  private errorQueue: ErrorRecord[] = [];
  private isInitialized = false;
  private isEnabled = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    // Check if Firebase is available
    if (!isFirebaseAvailable) {
      console.log('[Monitoring] Firebase not available, using console logging only');
      this.isInitialized = true;
      this.isEnabled = false;
      return;
    }

    try {
      await crashlytics().setCrashlyticsCollectionEnabled(IS_PRODUCTION);
      this.isEnabled = IS_PRODUCTION;
      
      if (!IS_PRODUCTION) {
        console.log('[Monitoring] Initialized in development mode');
      }
      
      this.isInitialized = true;
    } catch (error) {
      console.error('[Monitoring] Failed to initialize:', error);
      this.isEnabled = false;
    }
  }

  setUserIdentifier(id: string | null): void {
    this.userId = id;
    
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log('[Monitoring] User ID set:', id);
      return;
    }

    try {
      crashlytics().setUserId(id ?? '');
    } catch (error) {
      console.error('[Monitoring] Failed to set user ID:', error);
    }
  }

  recordError(error: Error, context: ErrorContext = {}): void {
    const timestamp = new Date().toISOString();
    const enrichedContext = {
      ...context,
      timestamp,
      platform: Platform.OS,
    };

    // Always add to local queue for debugging
    this.errorQueue.push({
      error,
      severity: 'error',
      context: enrichedContext,
      timestamp,
    });

    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.error('[Monitoring] Error recorded:', error.message, enrichedContext);
      return;
    }

    try {
      crashlytics().recordError(error);
      
      crashlytics().setAttribute('error_context', JSON.stringify(enrichedContext));
      crashlytics().setAttribute('error_screen', context.screen ?? 'unknown');
      crashlytics().setAttribute('error_component', context.component ?? 'unknown');
      crashlytics().setAttribute('error_action', context.action ?? 'unknown');

      AnalyticsService.logError(error, {
        screen: context.screen,
        component: context.component,
        action: context.action,
      });
    } catch (monitoringError) {
      console.error('[Monitoring] Failed to record error:', monitoringError);
    }
  }

  recordFatal(error: Error, context: ErrorContext = {}): void {
    const timestamp = new Date().toISOString();
    const enrichedContext = {
      ...context,
      timestamp,
      platform: Platform.OS,
    };

    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.error('[Monitoring] FATAL Error:', error.message, enrichedContext);
      return;
    }

    try {
      crashlytics().setAttribute('fatal_error', 'true');
      crashlytics().setAttribute('fatal_context', JSON.stringify(enrichedContext));
      crashlytics().setAttribute('fatal_screen', context.screen ?? 'unknown');
      crashlytics().setAttribute('fatal_component', context.component ?? 'unknown');
      crashlytics().setAttribute('fatal_action', context.action ?? 'unknown');

      crashlytics().crash();
    } catch (monitoringError) {
      console.error('[Monitoring] Failed to record fatal error:', monitoringError);
    }
  }

  log(message: string, level: 'info' | 'warning' | 'error' = 'info'): void {
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log(`[Monitoring] ${level.toUpperCase()}:`, message);
      return;
    }

    try {
      crashlytics().log(`[${level.toUpperCase()}] ${message}`);
    } catch (error) {
      console.error('[Monitoring] Failed to log message:', error);
    }
  }

  logBreadcrumb(message: string, category?: string): void {
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log('[Monitoring] Breadcrumb:', category ?? 'general', message);
      return;
    }

    try {
      crashlytics().log(`[${category ?? 'breadcrumb'}] ${message}`);
    } catch (error) {
      console.error('[Monitoring] Failed to log breadcrumb:', error);
    }
  }

  setCustomKey(key: string, value: string | number | boolean): void {
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log('[Monitoring] Custom key:', key, value);
      return;
    }

    try {
      crashlytics().setAttribute(key, String(value));
    } catch (error) {
      console.error('[Monitoring] Failed to set custom key:', error);
    }
  }

  getErrorHistory(): ErrorRecord[] {
    return [...this.errorQueue];
  }

  clearErrorHistory(): void {
    this.errorQueue = [];
  }

  isMonitoringAvailable(): boolean {
    return isFirebaseAvailable;
  }
}

export const MonitoringService = new MonitoringServiceClass();
export default MonitoringService;
