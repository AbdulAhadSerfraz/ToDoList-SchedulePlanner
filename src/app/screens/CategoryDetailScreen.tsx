import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';

import { RootStackParamList, Task } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useCategoryStore } from '../../store/categoryStore';
import { useTaskOperations } from '../../hooks/useTaskOperations';
import { useTheme, NEO_COLORS } from '../../theme';
import TaskCard from '../components/TaskCard';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'CategoryDetail'>;

const CategoryDetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { category } = route.params;
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  
  const { tasks, getTasksByCategory } = useTaskStore();
  const { hapticFeedback } = useSettingsStore();
  const { getCategoryConfig } = useCategoryStore();
  const { completeTask } = useTaskOperations();
  const [refreshing, setRefreshing] = useState(false);

  // Get tasks for this category dynamically
  const categoryTasks = useMemo(() => {
    return getTasksByCategory(category);
  }, [tasks, category, getTasksByCategory]);

  // Get category config for display
  const categoryConfig = useMemo(() => {
    return getCategoryConfig(category);
  }, [category, getCategoryConfig]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const handleTaskPress = useCallback((task: Task) => {
    navigation.navigate('TaskDetail', { taskId: task.id });
  }, [navigation]);

  const handleToggleComplete = useCallback(async (taskId: string) => {
    await completeTask(taskId);
  }, [completeTask]);

  const handleAddTask = useCallback(() => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    navigation.navigate('TaskDetail', {});
  }, [hapticFeedback, navigation]);

  // Use the category config label for display, or capitalize the category name
  const displayCategory = categoryConfig.label;

  const bgColor = isDark ? NEO_COLORS.backgroundDark : NEO_COLORS.backgroundLight;
  const textColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary;
  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: borderColor }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={28} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>{displayCategory}</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Task Count */}
      <View style={[styles.countContainer, { backgroundColor: theme.colors.surface, borderBottomColor: borderColor }]}>
        <Text style={[styles.countText, { color: theme.colors.textSecondary }]}>
          {categoryTasks.length} {categoryTasks.length === 1 ? 'task' : 'tasks'}
        </Text>
      </View>

      {/* Task List */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={NEO_COLORS.primary} />
        }
      >
        {categoryTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={70} color={theme.colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: textColor }]}>No open tasks</Text>
            <Text style={[styles.emptyMessage, { color: theme.colors.textSecondary }]}>
              There are no open tasks in the {displayCategory} category.
            </Text>
            <TouchableOpacity onPress={handleAddTask} style={[styles.addTaskButton, { backgroundColor: NEO_COLORS.primary }]} activeOpacity={0.85}>
              <Ionicons name="add" size={20} color={NEO_COLORS.textInverse} />
              <Text style={[styles.addTaskButtonText, { color: NEO_COLORS.textInverse }]}>Add Task</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.taskList}>
            {categoryTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onPress={handleTaskPress}
                onToggleComplete={handleToggleComplete}
                showDate
              />
            ))}
          </View>
        )}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Floating Action Button */}
      <View style={[styles.fabContainer, { bottom: 20 + insets.bottom }]}>
        <TouchableOpacity onPress={handleAddTask} style={[styles.fab, { backgroundColor: NEO_COLORS.primary }]} activeOpacity={0.85}>
          <Ionicons name="add" size={28} color={NEO_COLORS.textInverse} />
        </TouchableOpacity>
      </View>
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
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 44,
  },
  countContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  countText: {
    fontSize: 15,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  taskList: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  addTaskButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  addTaskButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomSpacing: {
    height: 100,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
});

export default CategoryDetailScreen;
