import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  sublabel?: string;
  color?: string;
  isDark?: boolean;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  icon,
  value,
  label,
  sublabel,
  color = '#3b82f6',
  isDark = false,
  delay = 0,
}) => {
  return (
    <Animated.View 
      entering={FadeInDown.duration(400).delay(delay)}
      className={`
        mx-5 mb-3 p-4 rounded-2xl flex-row items-center justify-between
        ${isDark ? 'bg-gray-800' : 'bg-white'}
      `}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.06,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <View className="flex-row items-center">
        <View 
          className="w-11 h-11 rounded-full items-center justify-center mr-4"
          style={{ backgroundColor: `${color}15` }}
        >
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <View>
          <Text className={`text-[16px] font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {label}
          </Text>
          {sublabel && (
            <Text className={`text-[13px] mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {sublabel}
            </Text>
          )}
        </View>
      </View>
      
      <Text className={`text-[28px] font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
        {value}
      </Text>
    </Animated.View>
  );
};
