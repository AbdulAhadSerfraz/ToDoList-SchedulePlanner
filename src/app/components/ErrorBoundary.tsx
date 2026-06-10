import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { MonitoringService } from '../../services';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
  fallbackComponent?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Production-grade Error Boundary
 * Catches React errors and prevents app crashes
 * Sends errors to MonitoringService for crash analytics
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.logErrorToMonitoring(error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {
      // Ignore haptic errors
    }
  }

  private logErrorToMonitoring(error: Error, errorInfo: ErrorInfo) {
    const timestamp = new Date().toISOString();
    
    MonitoringService.recordError(error, {
      component: 'ErrorBoundary',
      screen: 'global',
      action: 'component_crash',
      additionalData: {
        componentStack: errorInfo.componentStack ?? 'No component stack',
        timestamp,
        reactVersion: React.version,
      },
    });

    MonitoringService.logBreadcrumb(
      `Error caught in ErrorBoundary: ${error.message}`,
      'error'
    );

    if (__DEV__) {
      console.error('ErrorBoundary caught an error:', {
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        errorInfo: {
          componentStack: errorInfo.componentStack,
        },
        timestamp,
      });
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    
    MonitoringService.logBreadcrumb('Error boundary reset triggered', 'user_action');
    
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallbackComponent) {
        return this.props.fallbackComponent;
      }
      
      return (
        <ErrorFallback 
          error={this.state.error} 
          onReset={this.handleReset}
          errorInfo={this.state.errorInfo}
        />
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error: Error | null;
  onReset: () => void;
  errorInfo?: ErrorInfo | null;
}

const ErrorFallback: React.FC<ErrorFallbackProps> = ({ error, onReset, errorInfo }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="warning" size={64} color="#ef4444" accessibilityLabel="Warning icon" />
        </View>
        
        <Text style={styles.title} accessibilityRole="header">
          Something went wrong
        </Text>
        
        <Text style={styles.message}>
          We apologize for the inconvenience. The app encountered an unexpected error and has been reported to our team.
        </Text>

        {__DEV__ && error && (
          <View style={styles.debugContainer}>
            <Text style={styles.debugTitle}>Error Details (Dev Only):</Text>
            <Text style={styles.debugText}>{error.message}</Text>
            {errorInfo?.componentStack && (
              <Text style={styles.debugStack} numberOfLines={5}>
                {errorInfo.componentStack}
              </Text>
            )}
          </View>
        )}

        <TouchableOpacity 
          style={styles.button} 
          onPress={onReset} 
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Try again button"
          accessibilityHint="Attempts to recover from the error and reload the app"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="refresh" size={20} color="white" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Try Again</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          If the problem persists, please restart the app.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  debugContainer: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 16,
    marginBottom: 32,
    width: '100%',
  },
  debugTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  debugText: {
    fontSize: 12,
    color: '#ef4444',
    fontFamily: 'monospace',
  },
  debugStack: {
    fontSize: 10,
    color: '#6b7280',
    fontFamily: 'monospace',
    marginTop: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    minWidth: 200,
    minHeight: 56,
    justifyContent: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 24,
    textAlign: 'center',
  },
});

export default ErrorBoundary;
