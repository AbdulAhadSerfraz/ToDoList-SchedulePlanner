import React from 'react';
import { SafeAreaView, View } from 'react-native';
import { ScreenHeader } from './ScreenHeader';

interface ShellProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

// Lightweight layout shell: optional header + content area
export const Shell: React.FC<ShellProps> = ({ title, subtitle, children }) => {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      {title && (
        <ScreenHeader title={title} subtitle={subtitle} />
      )}
      <View style={{ flex: 1 }}>
        {children}
      </View>
    </SafeAreaView>
  );
};

export default Shell;
