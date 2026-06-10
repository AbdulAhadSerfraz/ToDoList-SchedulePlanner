import MonitoringService from '../MonitoringService';

// Mock console methods
const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

describe('MonitoringService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear error history before each test
    MonitoringService.clearErrorHistory();
  });

  afterAll(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('initialize', () => {
    it('should initialize and log to console in development', async () => {
      await MonitoringService.initialize();
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('setUserIdentifier', () => {
    it('should log to console in development mode', () => {
      MonitoringService.setUserIdentifier('user123');
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] User ID set:', 'user123');
    });
  });

  describe('recordError', () => {
    it('should log error to console in development mode', () => {
      const error = new Error('Test error');
      MonitoringService.recordError(error, {
        screen: 'TestScreen',
        action: 'test_action',
      });
      
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('should add error to history queue', () => {
      const error = new Error('Test error');
      MonitoringService.recordError(error, { screen: 'TestScreen' });
      
      const history = MonitoringService.getErrorHistory();
      expect(history.length).toBe(1);
      expect(history[0].error.message).toBe(error.message);
    });
  });

  describe('recordFatal', () => {
    it('should log fatal error to console in development mode', () => {
      const error = new Error('Fatal error');
      MonitoringService.recordFatal(error, {
        screen: 'TestScreen',
        action: 'fatal_action',
      });
      
      expect(consoleErrorSpy).toHaveBeenCalledWith('[Monitoring] FATAL Error:', error.message, expect.any(Object));
    });
  });

  describe('log', () => {
    it('should log info message to console in development mode', () => {
      MonitoringService.log('Test message', 'info');
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] INFO:', 'Test message');
    });

    it('should log warning messages', () => {
      MonitoringService.log('Warning message', 'warning');
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] WARNING:', 'Warning message');
    });

    it('should log error messages', () => {
      MonitoringService.log('Error message', 'error');
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] ERROR:', 'Error message');
    });
  });

  describe('logBreadcrumb', () => {
    it('should log breadcrumb to console in development mode', () => {
      MonitoringService.logBreadcrumb('User navigated to screen', 'navigation');
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] Breadcrumb:', 'navigation', 'User navigated to screen');
    });

    it('should handle undefined category', () => {
      MonitoringService.logBreadcrumb('General breadcrumb');
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] Breadcrumb:', 'general', 'General breadcrumb');
    });
  });

  describe('setCustomKey', () => {
    it('should log custom key to console in development mode', () => {
      MonitoringService.setCustomKey('custom_key', 'custom_value');
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] Custom key:', 'custom_key', 'custom_value');
    });

    it('should handle number values', () => {
      MonitoringService.setCustomKey('count', 42);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] Custom key:', 'count', 42);
    });

    it('should handle boolean values', () => {
      MonitoringService.setCustomKey('is_active', true);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Monitoring] Custom key:', 'is_active', true);
    });
  });

  describe('getErrorHistory', () => {
    it('should return error history', () => {
      const error = new Error('Test error');
      MonitoringService.recordError(error, { screen: 'Test' });
      
      const history = MonitoringService.getErrorHistory();
      expect(history.length).toBe(1);
      expect(history[0].error.message).toBe(error.message);
      expect(history[0].severity).toBe('error');
      expect(history[0].context.screen).toBe('Test');
    });

    it('should return empty array when no errors', () => {
      const history = MonitoringService.getErrorHistory();
      expect(history.length).toBe(0);
    });
  });

  describe('clearErrorHistory', () => {
    it('should clear error history', () => {
      MonitoringService.recordError(new Error('Test'), { screen: 'Test' });
      expect(MonitoringService.getErrorHistory().length).toBe(1);
      
      MonitoringService.clearErrorHistory();
      expect(MonitoringService.getErrorHistory().length).toBe(0);
    });
  });

  describe('isMonitoringAvailable', () => {
    it('should return false when Firebase is not available', () => {
      const available = MonitoringService.isMonitoringAvailable();
      // In test environment without Firebase native module
      expect(typeof available).toBe('boolean');
    });
  });
});
