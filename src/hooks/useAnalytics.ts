import { useEffect, useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { AnalyticsService } from '../services';

/**
 * Custom hook for analytics tracking
 * Provides methods for tracking events and screen views
 */
export const useAnalytics = () => {
  /**
   * Track a custom event
   */
  const trackEvent = useCallback((
    eventName: string,
    params?: Record<string, string | number | boolean>
  ) => {
    AnalyticsService.trackEvent(eventName, params);
  }, []);

  /**
   * Track a screen view
   */
  const trackScreen = useCallback((screenName: string) => {
    AnalyticsService.trackScreen(screenName);
  }, []);

  /**
   * Track an error
   */
  const logError = useCallback((error: Error, context?: Record<string, string | number | boolean>) => {
    AnalyticsService.logError(error, context);
  }, []);

  /**
   * Track performance metrics
   */
  const logPerformance = useCallback((metricName: string, duration: number) => {
    AnalyticsService.logPerformance(metricName, duration);
  }, []);

  /**
   * Set user ID for analytics
   */
  const setUserId = useCallback((userId: string | null) => {
    AnalyticsService.setUserId(userId);
  }, []);

  return {
    trackEvent,
    trackScreen,
    logError,
    logPerformance,
    setUserId,
  };
};

/**
 * Hook to automatically track screen views when component mounts
 */
export const useScreenTracking = (screenName: string) => {
  const hasTrackedRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      // Only track once per screen focus
      if (!hasTrackedRef.current) {
        AnalyticsService.trackScreen(screenName);
        hasTrackedRef.current = true;
      }

      return () => {
        hasTrackedRef.current = false;
      };
    }, [screenName])
  );
};

/**
 * Hook to track app open event
 */
export const useAppOpenTracking = () => {
  useEffect(() => {
    AnalyticsService.trackEvent('app_opened', {
      timestamp: Date.now(),
    });
  }, []);
};

/**
 * Hook to track user interactions
 */
export const useInteractionTracking = (actionName: string) => {
  const { trackEvent } = useAnalytics();

  const trackInteraction = useCallback((additionalParams?: Record<string, string | number | boolean>) => {
    trackEvent(`interaction_${actionName}`, additionalParams);
  }, [actionName, trackEvent]);

  return trackInteraction;
};

export default useAnalytics;
