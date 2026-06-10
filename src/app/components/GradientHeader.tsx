import React from 'react';
import { View, Text } from 'react-native';

interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  height?: number;
}

const GradientHeader: React.FC<GradientHeaderProps> = ({ title, subtitle, height = 180 }) => {
  return (
    <View
      style={{
        height,
        paddingHorizontal: 20,
        paddingBottom: 16,
        justifyContent: 'flex-end',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        backgroundColor: '#3b82f6', // simple solid color fallback (gradient can be added with expo-linear-gradient)
      }}
    >
      <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700' }}>{title}</Text>
      {subtitle ? (
        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>{subtitle}</Text>
      ) : null}
    </View>
  );
};

export default GradientHeader;
