import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Priority } from '../../types';

interface PrioritySelectorProps {
  selected: Priority;
  onSelect: (priority: Priority) => void;
  isDark?: boolean;
}

const priorities: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#ef4444' },
];

const PrioritySelector: React.FC<PrioritySelectorProps> = ({
  selected,
  onSelect,
  isDark = false,
}) => {
  return (
    <View style={styles.container}>
      {priorities.map((priority) => {
        const isSelected = selected === priority.value;
        return (
          <TouchableOpacity
            key={priority.value}
            onPress={() => onSelect(priority.value)}
            style={[
              styles.priorityButton,
              {
                borderColor: isSelected ? priority.color : isDark ? '#4b5563' : '#e5e7eb',
                backgroundColor: isSelected ? `${priority.color}15` : isDark ? '#1f2937' : '#ffffff',
              }
            ]}
            activeOpacity={0.7}
          >
            <View
              style={[styles.priorityDot, { backgroundColor: priority.color }]}
            />
            <Text
              style={[
                styles.priorityText,
                { color: isSelected ? (isDark ? '#e5e7eb' : '#1f2937') : isDark ? '#9ca3af' : '#4b5563' }
              ]}
            >
              {priority.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  priorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 4,
  },
  priorityText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default PrioritySelector;
