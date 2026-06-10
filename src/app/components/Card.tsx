import React from 'react';
import { View } from 'react-native';
import { useSettingsStore } from '../../store/settingsStore';

interface CardProps {
  children: React.ReactNode;
  isDark?: boolean;
  className?: string;
  elevated?: boolean;
}

const Card: React.FC<CardProps> = ({ children, isDark, className = '', elevated = true }) => {
  const { theme } = useSettingsStore();
  const dark = theme === 'dark' || isDark;

  const shadowStyle = elevated
    ? {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: dark ? 0.3 : 0.06,
        shadowRadius: 8,
        elevation: 3,
      }
    : {};

  return (
    <View
      className={`rounded-2xl p-4 ${dark ? 'bg-gray-800' : 'bg-white'} ${className}`}
      style={shadowStyle}
    >
      {children}
    </View>
  );
};

export default Card;
