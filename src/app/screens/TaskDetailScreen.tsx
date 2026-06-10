import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import dayjs from 'dayjs';
import Animated, { FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { RootStackParamList, Task, Priority, Category, RepeatType } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useCategoryStore } from '../../store/categoryStore';
import { useTheme } from '../../theme';
import { NotificationService } from '../../services/notificationService';
import { generateId } from '../../utils/helpers';
import PrioritySelector from '../components/PrioritySelector';
import TimePicker from '../components/TimePicker';
import RepeatSelector from '../components/RepeatSelector';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'TaskDetail'>;

const predefinedCategories: { value: Category; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { value: 'personal', label: 'Personal', icon: 'person', color: '#8b5cf6' },
  { value: 'work', label: 'Work', icon: 'briefcase', color: '#3b82f6' },
  { value: 'shopping', label: 'Shopping', icon: 'cart', color: '#f59e0b' },
  { value: 'health', label: 'Health', icon: 'heart', color: '#22c55e' },
  { value: 'other', label: 'Other', icon: 'pricetag', color: '#6b7280' },
];

const TaskDetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { taskId, date } = route.params || {};
  const { theme, isDark } = useTheme();
  
  const { addTask, updateTask, deleteTask, getTaskById, scheduleNotification, cancelNotification } = useTaskStore();
  const { hapticFeedback, defaultReminderTime, notificationsEnabled } = useSettingsStore();
  const { customCategories } = useCategoryStore();

  const existingTask = taskId ? getTaskById(taskId) : null;
  const isEditing = !!existingTask;

  const [title, setTitle] = useState(existingTask?.title || '');
  const [notes, setNotes] = useState(existingTask?.notes || '');
  const [category, setCategory] = useState<Category>(existingTask?.category || 'personal');
  const [customCategory, setCustomCategory] = useState('');
  const [priority, setPriority] = useState<Priority>(existingTask?.priority || 'medium');
  const [dueDate, setDueDate] = useState(existingTask?.dueDate || date || dayjs().format('YYYY-MM-DD'));
  const [dueTime, setDueTime] = useState(existingTask?.dueTime || '');
  const [reminderEnabled, setReminderEnabled] = useState(existingTask?.reminderEnabled || false);
  const [repeat, setRepeat] = useState<RepeatType>(existingTask?.repeat || 'none');
  const [subtasks, setSubtasks] = useState(existingTask?.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    if (hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const finalCategory: Category = (category || 'other').toString().toLowerCase().trim();

    const taskData: Partial<Task> = {
      title: title.trim(),
      notes: notes.trim(),
      category: finalCategory,
      priority,
      dueDate,
      dueTime: dueTime || undefined,
      reminderEnabled,
      repeat,
      subtasks,
    };

    if (isEditing && taskId) {
      updateTask(taskId, taskData);
      if (reminderEnabled && dueTime) {
        await scheduleNotification(taskId);
      } else {
        cancelNotification(taskId);
      }
    } else {
      const newTask = addTask(taskData);
      if (newTask && reminderEnabled && dueTime) {
        await scheduleNotification(newTask.id);
      }
    }

    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (taskId) {
              cancelNotification(taskId);
              deleteTask(taskId);
            }
            navigation.goBack();
          },
        },
      ]
    );
  };

  const addSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    
    const newSubtask = {
      id: generateId(),
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    
    setSubtasks([...subtasks, newSubtask]);
    setNewSubtaskTitle('');
  };

  const toggleSubtask = (subtaskId: string) => {
    setSubtasks(
      subtasks.map((st) =>
        st.id === subtaskId ? { ...st, completed: !st.completed } : st
      )
    );
  };

  const deleteSubtask = (subtaskId: string) => {
    setSubtasks(subtasks.filter((st) => st.id !== subtaskId));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { 
        borderBottomColor: theme.colors.border,
        backgroundColor: theme.colors.surface 
      }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {isEditing ? 'Edit Task' : 'New Task'}
        </Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <Text style={[styles.saveButtonText, { color: theme.colors.primary }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Title Input */}
          <Animated.View entering={FadeInUp.delay(100)} style={styles.inputContainer}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Task title"
              placeholderTextColor={theme.colors.textTertiary}
              style={[styles.titleInput, { color: theme.colors.text }]}
              autoFocus={!isEditing}
            />
          </Animated.View>

          {/* Notes Input */}
          <Animated.View entering={FadeInUp.delay(150)} style={styles.notesContainer}>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Add notes..."
              placeholderTextColor={theme.colors.textTertiary}
              multiline
              numberOfLines={3}
              style={[styles.notesInput, { color: theme.colors.textSecondary }]}
              textAlignVertical="top"
            />
          </Animated.View>

          {/* Category Selector */}
          <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Category</Text>
              <TouchableOpacity
                onPress={() => {
                  if (hapticFeedback) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  navigation.navigate('CategoryList', { mode: 'edit' });
                }}
                style={[styles.editButton, { 
                  backgroundColor: theme.colors.primaryContainer,
                  borderColor: theme.colors.border 
                }]}
              >
                <Text style={[styles.editButtonText, { color: theme.colors.primary }]}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.categoryContainer}>
              {predefinedCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  onPress={() => setCategory(cat.value)}
                  style={[
                    styles.categoryChip,
                    { 
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border 
                    },
                    category === cat.value && { backgroundColor: cat.color }
                  ]}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name={cat.icon} 
                    size={16} 
                    color={category === cat.value ? theme.colors.textInverse : cat.color} 
                  />
                  <Text style={[
                    styles.categoryChipText,
                    { color: category === cat.value ? theme.colors.textInverse : theme.colors.text },
                  ]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
              
              {customCategories.map((cat) => {
                const catKey = cat.name.toLowerCase();
                const isSelected = category === catKey;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategory(catKey as Category)}
                    style={[
                      styles.categoryChip,
                      { 
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.border 
                      },
                      isSelected && { backgroundColor: cat.color }
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name={cat.icon as keyof typeof Ionicons.glyphMap} 
                      size={16} 
                      color={isSelected ? theme.colors.textInverse : cat.color} 
                    />
                    <Text style={[
                      styles.categoryChipText,
                      { color: isSelected ? theme.colors.textInverse : theme.colors.text },
                    ]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              
              <TouchableOpacity
                onPress={() => {
                  if (hapticFeedback) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  navigation.navigate('IconPicker', {
                    categoryName: customCategory,
                    onSelect: (selectedCategory: string) => {
                      setCategory(selectedCategory as Category);
                    }
                  });
                }}
                style={[
                  styles.categoryChip,
                  styles.newCategoryChip,
                  { 
                    backgroundColor: theme.colors.primaryContainer,
                    borderColor: theme.colors.primary 
                  }
                ]}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={16} color={theme.colors.primary} />
                <Text style={[styles.categoryChipText, { color: theme.colors.primary }]}>New</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Date */}
          <Animated.View entering={FadeInUp.delay(250)} style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Due Date</Text>
            <View style={[styles.inputRow, { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border 
            }]}>
              <Ionicons name="calendar-outline" size={20} color={theme.colors.textSecondary} />
              <Text style={[styles.inputText, { color: theme.colors.text }]}>
                {dayjs(dueDate).format('MMM DD, YYYY')}
              </Text>
              <View style={styles.dateControls}>
                <TouchableOpacity
                  onPress={() => {
                    const newDate = dayjs(dueDate).subtract(1, 'day').format('YYYY-MM-DD');
                    setDueDate(newDate);
                  }}
                  style={styles.dateButton}
                >
                  <Ionicons name="chevron-back" size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    const newDate = dayjs(dueDate).add(1, 'day').format('YYYY-MM-DD');
                    setDueDate(newDate);
                  }}
                  style={styles.dateButton}
                >
                  <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>

          {/* Time Picker */}
          <Animated.View entering={FadeInUp.delay(300)} style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Time</Text>
            <View style={[styles.timePickerWrapper, { 
              backgroundColor: theme.colors.surface,
              shadowColor: theme.colors.shadow 
            }]}>
              <TimePicker value={dueTime} onChange={setDueTime} />
            </View>
          </Animated.View>

          {/* Reminder Toggle */}
          <Animated.View entering={FadeInUp.delay(350)} style={styles.section}>
            <View style={[styles.toggleRow, { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border 
            }]}>
              <View style={styles.toggleLeft}>
                <Ionicons name="notifications-outline" size={20} color={theme.colors.textSecondary} />
                <Text style={[styles.toggleText, { color: theme.colors.text }]}>Reminder</Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={(val) => {
                  const canEnable = notificationsEnabled && dueDate && dueTime;
                  if (val) {
                    if (canEnable) {
                      setReminderEnabled(true);
                    } else {
                      Alert.alert(
                        'Cannot enable reminder',
                        'Global notifications must be enabled and you must set a due date and time.',
                        [{ text: 'OK' }]
                      );
                    }
                  } else {
                    setReminderEnabled(false);
                  }
                }}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={reminderEnabled ? theme.colors.textInverse : '#f3f4f6'}
                disabled={!notificationsEnabled || !dueDate || !dueTime}
              />
            </View>
          </Animated.View>

          {/* Repeat Selector */}
          <Animated.View entering={FadeInUp.delay(375)} style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Repeat</Text>
            <RepeatSelector value={repeat} onChange={setRepeat} />
          </Animated.View>

          {/* Priority Selector */}
          <Animated.View entering={FadeInUp.delay(400)} style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Priority</Text>
            <PrioritySelector selected={priority} onSelect={setPriority} />
          </Animated.View>

          {/* Subtasks */}
          <Animated.View entering={FadeInUp.delay(450)} style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>
              Subtasks ({subtasks.filter(st => st.completed).length}/{subtasks.length})
            </Text>
            
            {subtasks.map((subtask) => (
              <View key={subtask.id} style={[styles.subtaskItem, { 
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border 
              }]}>
                <TouchableOpacity
                  onPress={() => toggleSubtask(subtask.id)}
                  style={[
                    styles.subtaskCheckbox,
                    { borderColor: theme.colors.border },
                    subtask.completed && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                  ]}
                >
                  {subtask.completed && (
                    <Ionicons name="checkmark" size={12} color={theme.colors.textInverse} />
                  )}
                </TouchableOpacity>
                <Text
                  style={[
                    styles.subtaskText,
                    { color: theme.colors.text },
                    subtask.completed && { textDecorationLine: 'line-through', color: theme.colors.textTertiary }
                  ]}
                >
                  {subtask.title}
                </Text>
                <TouchableOpacity onPress={() => deleteSubtask(subtask.id)}>
                  <Ionicons name="close" size={18} color={theme.colors.textTertiary} />
                </TouchableOpacity>
              </View>
            ))}

            <View style={[styles.addSubtaskRow, { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border 
            }]}>
              <Ionicons name="add" size={20} color={theme.colors.primary} />
              <TextInput
                value={newSubtaskTitle}
                onChangeText={setNewSubtaskTitle}
                onSubmitEditing={addSubtask}
                placeholder="Add sub-task"
                placeholderTextColor={theme.colors.textTertiary}
                style={[styles.addSubtaskInput, { color: theme.colors.text }]}
              />
            </View>
          </Animated.View>

          {/* Delete Button */}
          {isEditing && (
            <Animated.View entering={FadeInUp.delay(500)} style={styles.deleteSection}>
              <TouchableOpacity
                onPress={handleDelete}
                style={[styles.deleteButton, { borderColor: theme.colors.error }]}
                activeOpacity={0.8}
              >
                <Text style={[styles.deleteButtonText, { color: theme.colors.error }]}>Delete Task</Text>
              </TouchableOpacity>
            </Animated.View>
          )}

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  saveButton: {
    padding: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: 'bold',
    paddingVertical: 8,
  },
  notesContainer: {
    marginBottom: 24,
  },
  notesInput: {
    fontSize: 16,
    lineHeight: 24,
    paddingVertical: 8,
    minHeight: 80,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  newCategoryChip: {
    borderStyle: 'dashed',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  inputText: {
    marginLeft: 12,
    fontSize: 16,
    flex: 1,
  },
  dateControls: {
    flexDirection: 'row',
    gap: 8,
  },
  dateButton: {
    padding: 4,
  },
  timePickerWrapper: {
    borderRadius: 20,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  subtaskCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  subtaskText: {
    flex: 1,
    fontSize: 16,
  },
  addSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  addSubtaskInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  deleteSection: {
    marginBottom: 32,
  },
  deleteButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacing: {
    height: 80,
  },
});

export default TaskDetailScreen;
