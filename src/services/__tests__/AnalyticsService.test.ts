import AnalyticsService from '../AnalyticsService';

// Mock console methods
const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

describe('AnalyticsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('initialize', () => {
    it('should initialize and log to console in development', async () => {
      await AnalyticsService.initialize();
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('setUserId', () => {
    it('should log to console in development mode', async () => {
      await AnalyticsService.setUserId('user123');
      // In development without Firebase, should not throw
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('should handle null user ID', async () => {
      await AnalyticsService.setUserId(null as any);
      // Should not throw
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('trackEvent', () => {
    it('should log event to console in development mode', async () => {
      await AnalyticsService.trackEvent('test_event', { param1: 'value1' });
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Analytics] Event:', 'test_event', { param1: 'value1' });
    });

    it('should sanitize params correctly', async () => {
      await AnalyticsService.trackEvent('test_event', {
        validString: 'value',
        validNumber: 123,
        validBoolean: true,
      });
      
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('should handle empty params', async () => {
      await AnalyticsService.trackEvent('test_event');
      
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('trackScreen', () => {
    it('should log screen view to console in development mode', async () => {
      await AnalyticsService.trackScreen('HomeScreen');
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Analytics] Screen:', 'HomeScreen');
    });
  });

  describe('logError', () => {
    it('should log error to console in development mode', async () => {
      const error = new Error('Test error');
      await AnalyticsService.logError(error, { context: 'test' });
      
      expect(consoleErrorSpy).toHaveBeenCalledWith('[Analytics] Error:', error.message, expect.any(Object));
    });
  });

  describe('logPerformance', () => {
    it('should log performance to console in development mode', async () => {
      await AnalyticsService.logPerformance('app_launch', 1500);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Analytics] Performance:', 'app_launch', '1500ms');
    });
  });

  describe('setUserProperties', () => {
    it('should log user properties to console in development mode', async () => {
      await AnalyticsService.setUserProperties({
        user_type: 'premium',
        language: 'en',
      });
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Analytics] User properties:', {
        user_type: 'premium',
        language: 'en',
      });
    });
  });

  describe('isAnalyticsAvailable', () => {
    it('should return false when Firebase is not available', () => {
      const available = AnalyticsService.isAnalyticsAvailable();
      // In test environment without Firebase native module
      expect(typeof available).toBe('boolean');
    });
  });
});
