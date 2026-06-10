import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputFieldProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  icon?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  multiline?: boolean;
  numberOfLines?: number;
  error?: string;
  isDark?: boolean;
  className?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  autoFocus?: boolean;
  maxLength?: number;
  editable?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  secureTextEntry = false,
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
  error,
  isDark = false,
  className = '',
  accessibilityLabel,
  accessibilityHint,
  testID,
  autoFocus = false,
  maxLength,
  editable = true,
}) => {
  const inputId = testID || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <View className={`mb-4 ${className}`}>
      {label && (
        <Text 
          className={`text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
          accessibilityRole="text"
        >
          {label}
        </Text>
      )}
      
      <View 
        className={`
          flex-row items-center p-4 rounded-xl border
          ${error ? 'border-red-500' : isDark ? 'border-gray-600 bg-gray-800' : 'border-gray-200 bg-white'}
          ${!editable ? 'opacity-60' : ''}
        `}
        accessibilityLabel={accessibilityLabel || label}
        accessibilityHint={accessibilityHint}
      >
        {icon && (
          <Ionicons 
            name={icon as any} 
            size={20} 
            color={isDark ? '#9ca3af' : '#6b7280'} 
            className="mr-3"
            accessibilityElementsHidden={true}
            importantForAccessibility="no"
          />
        )}
        
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          className={`flex-1 ${isDark ? 'text-white' : 'text-gray-800'}`}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessibilityLabel={accessibilityLabel || label || placeholder}
          accessibilityHint={accessibilityHint}
          accessibilityRole="text"
          accessibilityState={{ disabled: !editable }}
          testID={testID}
          nativeID={inputId}
          autoFocus={autoFocus}
          maxLength={maxLength}
          editable={editable}
        />
      </View>
      
      {error && (
        <Text 
          className="text-red-500 text-sm mt-1"
          accessibilityRole="text"
          accessibilityLabel={`Error: ${error}`}
        >
          {error}
        </Text>
      )}
    </View>
  );
};

export default InputField;
