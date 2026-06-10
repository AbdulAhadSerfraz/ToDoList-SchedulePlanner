import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  };
  isDark?: boolean;
  showBack?: boolean;
  onBack?: () => void;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  rightAction,
  isDark = false,
  showBack = false,
  onBack,
}) => {
  return (
    <Animated.View 
      entering={FadeInDown.duration(400)}
      className="px-5 pt-3 pb-4"
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          {showBack && onBack && (
            <TouchableOpacity 
              onPress={onBack}
              className="mb-2 -ml-1"
              activeOpacity={0.7}
            >
              <Ionicons 
                name="chevron-back" 
                size={28} 
                color={isDark ? '#fff' : '#1f2937'} 
              />
            </TouchableOpacity>
          )}
          <Text 
            className={`text-[28px] font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}
            style={{ letterSpacing: -0.5 }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text className={`text-[15px] mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {subtitle}
            </Text>
          )}
        </View>
        {rightAction && (
          <TouchableOpacity
            onPress={rightAction.onPress}
            className="p-2 rounded-full active:opacity-70"
            activeOpacity={0.7}
          >
            <Ionicons 
              name={rightAction.icon} 
              size={24} 
              color={isDark ? '#9ca3af' : '#6b7280'} 
            />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};
