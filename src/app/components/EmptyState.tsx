import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  iconColor?: string;
  iconSize?: number;
  isDark?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message,
  iconColor,
  iconSize = 64,
  isDark = false,
}) => {
  const resolvedIconColor = iconColor ?? (isDark ? '#4b5563' : '#9ca3af');
  
  return (
    <Animated.View 
      entering={FadeInUp.duration(500).delay(200)}
      className="items-center justify-center py-16 px-8"
    >
      <Animated.View 
        entering={FadeIn.duration(600).delay(300)}
        className="mb-6"
      >
        <Ionicons 
          name={icon} 
          size={iconSize} 
          color={resolvedIconColor}
          style={{ opacity: 0.8 }}
        />
      </Animated.View>
      
      <Animated.View entering={FadeIn.duration(500).delay(400)}>
        <Text 
          className={`text-xl font-bold text-center mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}
        >
          {title}
        </Text>
      </Animated.View>
      
      <Animated.View entering={FadeIn.duration(500).delay(500)}>
        <Text 
          className={`text-[15px] text-center leading-6 max-w-[280px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
        >
          {message}
        </Text>
      </Animated.View>
    </Animated.View>
  );
};
