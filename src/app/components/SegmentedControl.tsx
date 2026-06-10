import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface SegmentedControlProps {
  options: { label: string; value: string }[];
  selectedValue: string;
  onSelect: (value: string) => void;
  isDark?: boolean;
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  options,
  selectedValue,
  onSelect,
  isDark = false,
}) => {
  return (
    <Animated.View entering={FadeInDown.duration(400)} className="px-5 mb-6">
      <View 
        className={`
          flex-row p-1.5 rounded-xl
          ${isDark ? 'bg-gray-800' : 'bg-gray-100'}
        `}
      >
        {options.map((option) => {
          const isSelected = selectedValue === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => onSelect(option.value)}
              className={`flex-1 py-2.5 px-2 rounded-lg items-center justify-center`}
              style={{
                backgroundColor: isSelected 
                  ? '#3b82f6'
                  : 'transparent',
              }}
              activeOpacity={0.8}
            >
              <Text 
                className={`text-[14px] font-medium ${
                  isSelected 
                    ? 'text-white'
                    : isDark ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </Animated.View>
  );
};
