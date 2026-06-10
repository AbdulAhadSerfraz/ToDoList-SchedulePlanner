import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface IconButtonProps {
  onPress: () => void;
  icon: string;
  size?: number;
  color?: string;
  accessibilityLabel: string;
  accessibilityHint?: string;
  bgColor?: string;
  disabled?: boolean;
  testID?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  onPress,
  icon,
  size = 20,
  color = '#fff',
  accessibilityLabel,
  accessibilityHint,
  bgColor = '#3b82f6',
  disabled = false,
  testID,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      testID={testID}
      style={{ 
        width: 44, 
        height: 44, 
        borderRadius: 999, 
        backgroundColor: disabled ? '#d1d5db' : bgColor, 
        alignItems: 'center', 
        justifyContent: 'center',
        opacity: disabled ? 0.6 : 1,
      }}
      activeOpacity={0.7}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons 
        name={icon as any} 
        size={size} 
        color={disabled ? '#9ca3af' : color}
        accessibilityElementsHidden={true}
        importantForAccessibility="no"
      />
    </TouchableOpacity>
  );
};

export default IconButton;
