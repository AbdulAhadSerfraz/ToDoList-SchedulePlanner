import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Dynamic import to handle cases where Firebase isn't available
let analytics: any = null;
let isFirebaseAvailable = false;

try {
  // Only import if not in Expo Go or web
  const rnfbAnalytics = require('@react-native-firebase/analytics');
  analytics = rnfbAnalytics.default;
  isFirebaseAvailable = true;
} catch (error) {
  console.warn('[Analytics] Firebase Analytics not available. Using fallback logging.');
  isFirebaseAvailable = false;
}

type AnalyticsEventParams = {
  [key: string]: string | number | boolean | undefined;
};

type ErrorContext = {
  screen?: string;
  action?: string;
  component?: string;
  [key: string]: string | number | boolean | undefined;
};

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';
const IS_PRODUCTION = !__DEV__;

class AnalyticsServiceClass {
  private userId: string | null = null;
  private isInitialized = false;
  private isEnabled = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    // Check if Firebase is available
    if (!isFirebaseAvailable) {
      console.log('[Analytics] Firebase not available, using console logging only');
      this.isInitialized = true;
      this.isEnabled = false;
      return;
    }

    try {
      await analytics().setAnalyticsCollectionEnabled(IS_PRODUCTION);
      this.isInitialized = true;
      this.isEnabled = IS_PRODUCTION;
      
      if (!IS_PRODUCTION) {
        console.log('[Analytics] Initialized in development mode');
      }
    } catch (error) {
      console.error('[Analytics] Failed to initialize:', error);
      this.isEnabled = false;
    }
  }

  async setUserId(userId: string | null): Promise<void> {
    this.userId = userId;
    
    if (!IS_PRODUCTION || !isFirebaseAvailable) return;

    try {
      await analytics().setUserId(userId);
    } catch (error) {
      console.error('[Analytics] Failed to set user ID:', error);
    }
  }

  async trackEvent(
    eventName: string,
    params: AnalyticsEventParams = {}
  ): Promise<void> {
    // Always log to console in development
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log('[Analytics] Event:', eventName, params);
      return;
    }

    try {
      const sanitizedParams = this.sanitizeParams({
        ...params,
        timestamp: Date.now(),
        platform: Platform.OS,
        app_version: APP_VERSION,
        ...(this.userId && { user_id: this.userId }),
      });

      await analytics().logEvent(eventName, sanitizedParams);
    } catch (error) {
      console.error('[Analytics] Failed to track event:', error);
    }
  }

  async trackScreen(screenName: string, screenClass?: string): Promise<void> {
    // Always log to console in development
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log('[Analytics] Screen:', screenName);
      return;
    }

    try {
      await analytics().logScreenView({
        screen_name: screenName,
        screen_class: screenClass ?? screenName,
      });
    } catch (error) {
      console.error('[Analytics] Failed to track screen:', error);
    }
  }

  async logError(error: Error, context?: ErrorContext): Promise<void> {
    // Always log to console
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.error('[Analytics] Error:', error.message, context);
      return;
    }

    try {
      await this.trackEvent('app_error', {
        error_message: error.message,
        error_name: error.name,
        error_stack: error.stack?.substring(0, 100) ?? 'No stack trace',
        ...context,
      });
    } catch (trackError) {
      console.error('[Analytics] Failed to log error:', trackError);
    }
  }

  async logPerformance(metricName: string, duration: number): Promise<void> {
    // Always log to console in development
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log('[Analytics] Performance:', metricName, `${duration}ms`);
      return;
    }

    try {
      await this.trackEvent('app_performance', {
        metric_name: metricName,
        duration_ms: Math.round(duration),
      });
    } catch (error) {
      console.error('[Analytics] Failed to log performance:', error);
    }
  }

  async setUserProperties(properties: Record<string, string>): Promise<void> {
    // Always log to console in development
    if (!IS_PRODUCTION || !isFirebaseAvailable) {
      console.log('[Analytics] User properties:', properties);
      return;
    }

    try {
      for (const [key, value] of Object.entries(properties)) {
        await analytics().setUserProperty(key, value);
      }
    } catch (error) {
      console.error('[Analytics] Failed to set user properties:', error);
    }
  }

  isAnalyticsAvailable(): boolean {
    return isFirebaseAvailable;
  }

  private sanitizeParams(params: AnalyticsEventParams): Record<string, string | number | boolean> {
    const sanitized: Record<string, string | number | boolean> = {};
    
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      
      if (typeof value === 'string') {
        sanitized[key] = value.substring(0, 100);
      } else if (typeof value === 'number') {
        sanitized[key] = value;
      } else if (typeof value === 'boolean') {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }
}

export const AnalyticsService = new AnalyticsServiceClass();
export default AnalyticsService;
