import React from 'react';
import { Text, View } from 'react-native';
import Shell from '../components/Shell';

const DemoShellScreen: React.FC = () => {
  return (
    <Shell title="Demo Shell" subtitle="A simple, reusable layout scaffold">
      <View style={{ padding: 16 }}>
        <Text>Shell provides a consistent header area and content container for screens.</Text>
      </View>
    </Shell>
  );
};

export default DemoShellScreen;
