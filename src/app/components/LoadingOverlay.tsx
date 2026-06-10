import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  isDark?: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isVisible,
  message,
  isDark = false,
}) => {
  if (!isVisible) return null;

  return (
    <View className="absolute inset-0 bg-black/30 items-center justify-center z-50">
      <View 
        className={`
          p-6 rounded-2xl items-center
          ${isDark ? 'bg-gray-800' : 'bg-white'}
        `}
      >
        <ActivityIndicator 
          size="large" 
          color={isDark ? '#3b82f6' : '#3b82f6'} 
        />
        {message && (
          <Text 
            className={`mt-3 text-base font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}
          >
            {message}
          </Text>
        )}
      </View>
    </View>
  );
};