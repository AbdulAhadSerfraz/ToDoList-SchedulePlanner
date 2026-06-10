import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, SlideInRight } from 'react-native-reanimated';
import dayjs from 'dayjs';

import { Task, RootStackParamList } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTaskOperations } from '../../hooks/useTaskOperations';
import { useTheme, NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_TYPOGRAPHY } from '../../theme';
import { useCategoryStore } from '../../store/categoryStore';
import BentoCard from '../components/neo/BentoCard';
import NeoCheckbox from '../components/neo/NeoCheckbox';
import NeoButton from '../components/neo/NeoButton';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type FilterType = 'all' | 'today' | 'soon' | 'done';

const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_PADDING = 20;

const TasksScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { tasks, getTodayTasks, getUpcomingTasks } = useTaskStore();
  const { hapticFeedback } = useSettingsStore();
  const { getCategoryConfig } = useCategoryStore();
  const { completeTask } = useTaskOperations();
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
  const bgColor = isDark ? NEO_COLORS.backgroundDark : NEO_COLORS.backgroundLight;
  const textColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary;

  const filterOptions: { label: string; value: FilterType }[] = [
    { label: 'All', value: 'all' },
    { label: 'Today', value: 'today' },
    { label: 'Soon', value: 'soon' },
    { label: 'Done', value: 'done' },
  ];

  const getFilteredTaskList = useMemo(() => {
    switch (activeFilter) {
      case 'today':
        return getTodayTasks();
      case 'soon':
        return getUpcomingTasks().slice(0, 10);
      case 'done':
        return tasks.filter((t) => t.completed);
      default:
        return tasks.filter((t) => !t.completed);
    }
  }, [activeFilter, tasks, getTodayTasks, getUpcomingTasks]);

  const topFocusTask = useMemo(() => {
    const incompleteTasks = tasks.filter((t) => !t.completed && t.priority === 'high');
    if (incompleteTasks.length === 0) return null;
    return incompleteTasks[0];
  }, [tasks]);

  const taskStats = useMemo(() => {
    const today = getTodayTasks();
    const upcoming = getUpcomingTasks();
    const done = tasks.filter((t) => t.completed);
    return {
      all: tasks.filter((t) => !t.completed).length,
      today: today.length,
      soon: upcoming.length,
      done: done.length,
    };
  }, [tasks, getTodayTasks, getUpcomingTasks]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleTaskPress = useCallback(
    (task: Task) => {
      navigation.navigate('TaskDetail', { taskId: task.id });
    },
    [navigation]
  );

  const handleToggleComplete = useCallback(
    async (taskId: string) => {
      await completeTask(taskId);
    },
    [completeTask]
  );

  const handleAddTask = useCallback(() => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    navigation.navigate('TaskDetail', {});
  }, [hapticFeedback, navigation]);

  const handleSettings = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const getPriorityValue = (priority: string): 'low' | 'medium' | 'high' => {
    if (priority === 'high') return 'high';
    if (priority === 'medium') return 'medium';
    return 'low';
  };

  const getCategoryColor = (category: string): string => {
    const config = getCategoryConfig(category);
    const colorMap: Record<string, string> = {
      work: NEO_COLORS.categoryWork,
      personal: NEO_COLORS.categoryPersonal,
      health: NEO_COLORS.categoryHealth,
      fitness: NEO_COLORS.categoryHealth,
      grocery: NEO_COLORS.categoryGrocery,
      shopping: NEO_COLORS.categoryGrocery,
      cooking: NEO_COLORS.categoryCooking,
      default: NEO_COLORS.categoryFocus,
    };
    return colorMap[category.toLowerCase()] || colorMap.default;
  };

  const renderFilterButton = (option: { label: string; value: FilterType }) => {
    const isSelected = activeFilter === option.value;
    const count = taskStats[option.value];

    return (
      <TouchableOpacity
        key={option.value}
        onPress={() => {
          if (hapticFeedback) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          setActiveFilter(option.value);
        }}
        style={[
          styles.filterButton,
          isSelected && {
            backgroundColor: NEO_COLORS.primary,
            borderColor: borderColor,
            ...NEO_SHADOWS.soft,
          },
        ]}
        activeOpacity={0.85}
      >
        <Text
          style={[
            styles.filterText,
            { color: isSelected ? NEO_COLORS.textInverse : textColor },
          ]}
        >
          {option.label}
        </Text>
        <View
          style={[
            styles.filterBadge,
            {
              backgroundColor: isSelected
                ? 'rgba(255,255,255,0.2)'
                : `${NEO_COLORS.primary}20`,
            },
          ]}
        >
          <Text
            style={[
              styles.filterBadgeText,
              { color: isSelected ? NEO_COLORS.textInverse : NEO_COLORS.primary },
            ]}
          >
            {count}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderTaskTile = (task: Task, index: number) => {
    const categoryColor = getCategoryColor(task.category);
    const categoryConfig = getCategoryConfig(task.category);

    return (
      <Animated.View
        key={task.id}
        entering={FadeInDown.delay(index * 50).springify()}
        style={styles.taskTileWrapper}
      >
        <BentoCard
          customColor={categoryColor}
          size="md"
          style={styles.taskTile}
          onPress={() => handleTaskPress(task)}
        >
          <View style={styles.taskTileContent}>
            <View style={styles.taskTileTop}>
              <View style={[styles.categoryIcon, { backgroundColor: 'rgba(255,255,255,0.5)' }]}>
                <Ionicons
                  name={categoryConfig.icon as any}
                  size={20}
                  color={NEO_COLORS.textPrimary}
                />
              </View>
              {task.priority === 'high' && (
                <View style={styles.priorityBadge}>
                  <Ionicons name="alert" size={12} color={NEO_COLORS.error} />
                </View>
              )}
            </View>
            <View style={styles.taskTileBottom}>
              <Text style={styles.taskTileTitle} numberOfLines={2}>
                {task.title}
              </Text>
              <Text style={styles.taskTileMeta}>
                {task.dueTime || dayjs(task.dueDate).format('MMM D')}
              </Text>
            </View>
          </View>
        </BentoCard>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={NEO_COLORS.primary} />
        }
      >
        {/* Header */}
        <Animated.View entering={FadeIn.delay(100)} style={styles.header}>
          <TouchableOpacity onPress={handleSettings} style={[styles.headerIcon, { borderColor }]}>
            <Ionicons name="menu" size={24} color={textColor} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: textColor }]}>Master List</Text>
          <TouchableOpacity
            onPress={handleAddTask}
            style={[styles.headerIcon, { borderColor, backgroundColor: NEO_COLORS.primary }]}
          >
            <Ionicons name="add" size={24} color={NEO_COLORS.textInverse} />
          </TouchableOpacity>
        </Animated.View>

        {/* Filter Pills */}
        <Animated.View entering={SlideInRight.delay(200)} style={styles.filterContainer}>
          <BentoCard size="sm" style={styles.filterCard}>
            <View style={styles.filterRow}>{filterOptions.map(renderFilterButton)}</View>
          </BentoCard>
        </Animated.View>

        {/* Top Focus Card */}
        {topFocusTask && activeFilter === 'all' && (
          <Animated.View entering={FadeInDown.delay(300)} style={styles.focusSection}>
            <Text style={[styles.sectionLabel, { color: NEO_COLORS.primary }]}>TOP FOCUS</Text>
            <BentoCard variant="primary" size="lg" style={styles.focusCard}>
              <View style={styles.focusContent}>
                <View style={styles.focusHeader}>
                  <View style={styles.focusBadge}>
                    <Ionicons name="flash" size={14} color={NEO_COLORS.textInverse} />
                    <Text style={styles.focusBadgeText}>HIGH PRIORITY</Text>
                  </View>
                </View>
                <Text style={styles.focusTitle} numberOfLines={2}>
                  {topFocusTask.title}
                </Text>
                <View style={styles.focusMeta}>
                  <Ionicons name="time" size={14} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.focusMetaText}>
                    Due {topFocusTask.dueTime || 'Today'}
                  </Text>
                </View>
                <NeoButton
                  title="COMPLETE"
                  size="sm"
                  onPress={() => handleToggleComplete(topFocusTask.id)}
                  style={styles.focusButton}
                />
              </View>
            </BentoCard>
          </Animated.View>
        )}

        {/* Task Grid */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.taskGridSection}>
          {getFilteredTaskList.length === 0 ? (
            <BentoCard size="lg" style={styles.emptyCard}>
              <View style={styles.emptyContent}>
                <View style={[styles.emptyIcon, { backgroundColor: `${NEO_COLORS.primary}15` }]}>
                  <Ionicons name="checkmark-done" size={48} color={NEO_COLORS.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: textColor }]}>All Clear!</Text>
                <Text style={[styles.emptyMessage, { color: NEO_COLORS.textSecondary }]}>
                  {activeFilter === 'done'
                    ? 'No completed tasks yet. Finish some quests!'
                    : 'No quests here. Time to add new missions!'}
                </Text>
                <NeoButton
                  title="Add Quest"
                  size="md"
                  onPress={handleAddTask}
                  style={styles.emptyButton}
                />
              </View>
            </BentoCard>
          ) : (
            <View style={styles.taskGrid}>
              {getFilteredTaskList.map((task, index) => renderTaskTile(task, index))}
            </View>
          )}
        </Animated.View>

        {/* Bottom Spacing */}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* FAB */}
      <Animated.View
        entering={FadeIn.delay(500)}
        style={[styles.fabContainer, { bottom: 90 + insets.bottom }]}
      >
        <TouchableOpacity
          onPress={handleAddTask}
          style={[styles.fab, { backgroundColor: NEO_COLORS.primary, borderColor }]}
        >
          <Ionicons name="add" size={32} color={NEO_COLORS.textInverse} />
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: CARD_PADDING,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: NEO_BORDERS.base,
    alignItems: 'center',
    justifyContent: 'center',
    ...NEO_SHADOWS.soft,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
  },
  filterContainer: {
    marginBottom: 20,
  },
  filterCard: {
    padding: 8,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: NEO_RADIUS.button,
    borderWidth: NEO_BORDERS.base,
    borderColor: 'transparent',
    gap: 6,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.05,
  },
  filterBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: NEO_RADIUS.button,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  focusSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.15,
    marginBottom: 8,
    marginLeft: 4,
  },
  focusCard: {
    padding: 24,
  },
  focusContent: {
    gap: 12,
  },
  focusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  focusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: NEO_RADIUS.button,
    borderWidth: NEO_BORDERS.base,
    borderColor: 'rgba(255,255,255,0.3)',
    gap: 4,
  },
  focusBadgeText: {
    color: NEO_COLORS.textInverse,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  focusTitle: {
    color: NEO_COLORS.textInverse,
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
  },
  focusMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  focusMetaText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  focusButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  taskGridSection: {
    marginBottom: 20,
  },
  taskGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  taskTileWrapper: {
    width: (width - CARD_PADDING * 2 - CARD_GAP) / 2,
  },
  taskTile: {
    aspectRatio: 1,
    padding: 16,
  },
  taskTileContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  taskTileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: NEO_BORDERS.base,
    borderColor: NEO_COLORS.border,
  },
  priorityBadge: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    padding: 4,
    borderRadius: 8,
  },
  taskTileBottom: {
    gap: 4,
  },
  taskTileTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: NEO_COLORS.textPrimary,
    lineHeight: 20,
  },
  taskTileMeta: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(0,0,0,0.6)',
    textTransform: 'uppercase',
  },
  emptyCard: {
    padding: 32,
  },
  emptyContent: {
    alignItems: 'center',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  emptyButton: {
    paddingHorizontal: 24,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderWidth: NEO_BORDERS.thick,
    alignItems: 'center',
    justifyContent: 'center',
    ...NEO_SHADOWS.fab,
  },
});

export default TasksScreen;
