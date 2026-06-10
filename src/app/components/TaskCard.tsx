import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../../types';
import { formatDate, formatTime, getPriorityColor } from '../../utils/helpers';
import { useCategoryStore } from '../../store/categoryStore';
import { useTheme } from '../../theme';
import * as Haptics from 'expo-haptics';

interface TaskCardProps {
  task: Task;
  onPress: (task: Task) => void;
  onToggleComplete: (taskId: string) => void;
  showDate?: boolean;
  showCategory?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onToggleComplete,
  showDate = false,
  showCategory = true,
}) => {
  const { theme, isDark } = useTheme();
  const { getCategoryConfig } = useCategoryStore();
  
  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggleComplete(task.id);
  };

  const completedSubtasks = task.subtasks.filter((st) => st.completed).length;
  const totalSubtasks = task.subtasks.length;
  const priorityColor = getPriorityColor(task.priority);
  const categoryConfig = getCategoryConfig(task.category);
  const isRepeating = task.repeat !== 'none';

  const getAccessibilityLabel = () => {
    const status = task.completed ? 'Completed' : 'Not completed';
    const priority = `${task.priority} priority`;
    const subtasks = totalSubtasks > 0 ? `, ${completedSubtasks} of ${totalSubtasks} subtasks done` : '';
    const reminder = task.reminderEnabled ? ', has reminder' : '';
    const repeating = isRepeating ? ', repeating task' : '';
    return `${task.title}, ${status}, ${priority}${subtasks}${reminder}${repeating}`;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => onPress(task)}
        style={[
          styles.card,
          { 
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow,
            opacity: task.completed ? 0.7 : 1,
          }
        ]}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={getAccessibilityLabel()}
        accessibilityHint="Double tap to view task details"
      >
        {/* Left Priority Accent Line */}
        <View 
          style={[styles.priorityLine, { backgroundColor: priorityColor }]} 
          accessibilityElementsHidden={true}
        />

        {/* Circular Checkbox */}
        <TouchableOpacity
          onPress={handleToggle}
          activeOpacity={0.8}
          style={styles.checkboxContainer}
          accessibilityRole="switch"
          accessibilityLabel={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
          accessibilityState={{ checked: task.completed }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <View style={[
            styles.checkbox,
            { borderColor: task.completed ? theme.colors.primary : theme.colors.border },
            task.completed && { backgroundColor: theme.colors.primary }
          ]}>
            {task.completed && (
              <Ionicons 
                name="checkmark" 
                size={18} 
                color={theme.colors.textInverse}
                accessibilityElementsHidden={true}
              />
            )}
          </View>
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              { color: task.completed ? theme.colors.textTertiary : theme.colors.text },
              task.completed && styles.titleCompleted
            ]}
            numberOfLines={1}
          >
            {task.title}
          </Text>

          {/* Meta Info Row */}
          <View style={styles.metaRow} accessibilityElementsHidden={true}>
            {showCategory && (
              <View style={styles.categoryItem}>
                <View style={[styles.categoryDot, { backgroundColor: categoryConfig.color }]} />
                <Text style={[styles.categoryText, { color: categoryConfig.color }]}>
                  {categoryConfig.label}
                </Text>
              </View>
            )}

            {showDate && (
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={13} color={theme.colors.textTertiary} />
                <Text style={[styles.metaText, { color: theme.colors.textTertiary }]}>
                  {formatDate(task.dueDate)}
                </Text>
              </View>
            )}

            {task.dueTime && (
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={13} color={theme.colors.textTertiary} />
                <Text style={[styles.metaText, { color: theme.colors.textTertiary }]}>
                  {formatTime(task.dueTime)}
                </Text>
              </View>
            )}

            {totalSubtasks > 0 && (
              <View style={styles.metaItem}>
                <Ionicons name="list-outline" size={13} color={theme.colors.textTertiary} />
                <Text style={[styles.metaText, { color: theme.colors.textTertiary }]}>
                  {completedSubtasks}/{totalSubtasks}
                </Text>
              </View>
            )}

            {isRepeating && (
              <View style={styles.metaItem}>
                <Ionicons name="repeat" size={13} color={theme.colors.textTertiary} />
              </View>
            )}

            {task.reminderEnabled && (
              <Ionicons name="notifications-outline" size={13} color={theme.colors.textTertiary} />
            )}
          </View>
        </View>

        {/* Right Priority Indicator */}
        <View 
          style={[styles.priorityDot, { backgroundColor: priorityColor }]} 
          accessibilityElementsHidden={true}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    minHeight: 80,
  },
  priorityLine: {
    position: 'absolute',
    left: 0,
    top: 16,
    bottom: 16,
    width: 4,
    borderRadius: 2,
  },
  checkboxContainer: {
    marginRight: 16,
  },
  checkbox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  metaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default TaskCard;
