import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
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
import { useTheme, NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS } from '../../theme';
import { useCategoryStore } from '../../store/categoryStore';
import { getDaysInMonth, getFirstDayOfMonth } from '../../utils/helpers';
import BentoCard from '../components/neo/BentoCard';
import NeoCheckbox from '../components/neo/NeoCheckbox';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');
const CALENDAR_PADDING = 20;
const DAY_SIZE = (width - CALENDAR_PADDING * 2 - 48) / 7;

const CalendarScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { tasks } = useTaskStore();
  const { hapticFeedback } = useSettingsStore();
  const { getCategoryConfig } = useCategoryStore();
  const { completeTask } = useTaskOperations();

  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [selectedTasks, setSelectedTasks] = useState<Task[]>([]);

  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
  const bgColor = isDark ? NEO_COLORS.backgroundDark : NEO_COLORS.backgroundLight;
  const textColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary;
  const surfaceColor = isDark ? NEO_COLORS.surfaceDark : NEO_COLORS.surfaceLight;

  useEffect(() => {
    const tasksForDate = tasks.filter((task) => task.dueDate === selectedDate);
    setSelectedTasks(tasksForDate);
  }, [selectedDate, tasks]);

  const monthName = currentMonth.format('MMMM YYYY');
  const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  const calendarData = useMemo(() => {
    const year = currentMonth.year();
    const month = currentMonth.month();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const today = dayjs().format('YYYY-MM-DD');

    const days: Array<{
      day: number;
      date: string;
      isCurrentMonth: boolean;
      isToday: boolean;
      hasTasks: boolean;
      taskCount: number;
    }> = [];

    // Previous month days
    const prevMonthDays = getDaysInMonth(year, month - 1);
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = prevMonthDays - i;
      const date = dayjs(new Date(year, month - 1, day)).format('YYYY-MM-DD');
      const dayTasks = tasks.filter((t) => t.dueDate === date);
      days.push({
        day,
        date,
        isCurrentMonth: false,
        isToday: false,
        hasTasks: dayTasks.length > 0,
        taskCount: dayTasks.length,
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = dayjs(new Date(year, month, day)).format('YYYY-MM-DD');
      const dayTasks = tasks.filter((t) => t.dueDate === date);
      days.push({
        day,
        date,
        isCurrentMonth: true,
        isToday: date === today,
        hasTasks: dayTasks.length > 0,
        taskCount: dayTasks.length,
      });
    }

    // Next month days
    const remainingCells = 42 - days.length;
    for (let day = 1; day <= remainingCells; day++) {
      const date = dayjs(new Date(year, month + 1, day)).format('YYYY-MM-DD');
      const dayTasks = tasks.filter((t) => t.dueDate === date);
      days.push({
        day,
        date,
        isCurrentMonth: false,
        isToday: false,
        hasTasks: dayTasks.length > 0,
        taskCount: dayTasks.length,
      });
    }

    return days;
  }, [currentMonth, tasks]);

  const handlePreviousMonth = useCallback(() => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMonth(currentMonth.subtract(1, 'month'));
  }, [hapticFeedback, currentMonth]);

  const handleNextMonth = useCallback(() => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMonth(currentMonth.add(1, 'month'));
  }, [hapticFeedback, currentMonth]);

  const handleDateSelect = useCallback(
    (date: string) => {
      if (hapticFeedback) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      setSelectedDate(date);
    },
    [hapticFeedback]
  );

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
    navigation.navigate('TaskDetail', { date: selectedDate });
  }, [hapticFeedback, navigation, selectedDate]);

  const getPriorityValue = (priority: string): 'low' | 'medium' | 'high' => {
    if (priority === 'high') return 'high';
    if (priority === 'medium') return 'medium';
    return 'low';
  };

  const getCategoryColor = (category: string): string => {
    const colorMap: Record<string, string> = {
      work: NEO_COLORS.categoryWork,
      personal: NEO_COLORS.categoryPersonal,
      health: NEO_COLORS.categoryHealth,
      fitness: NEO_COLORS.categoryHealth,
      grocery: NEO_COLORS.categoryGrocery,
      default: NEO_COLORS.categoryFocus,
    };
    return colorMap[category.toLowerCase()] || colorMap.default;
  };

  const renderDayCell = (
    dayData: {
      day: number;
      date: string;
      isCurrentMonth: boolean;
      isToday: boolean;
      hasTasks: boolean;
      taskCount: number;
    },
    index: number
  ) => {
    const isSelected = dayData.date === selectedDate;
    const cellStyle = [
      styles.dayCell,
      dayData.isToday && styles.todayCell,
      isSelected && styles.selectedCell,
      isSelected && { backgroundColor: NEO_COLORS.primary },
      !dayData.isCurrentMonth && styles.otherMonthCell,
    ];

    const textStyle = [
      styles.dayText,
      { color: textColor },
      (isSelected || dayData.isToday) && { color: NEO_COLORS.textInverse },
      !dayData.isCurrentMonth && { color: NEO_COLORS.textTertiary },
    ];

    return (
      <TouchableOpacity
        key={`day-${index}`}
        style={cellStyle}
        onPress={() => handleDateSelect(dayData.date)}
        activeOpacity={0.8}
      >
        <Text style={textStyle}>{dayData.day}</Text>
        {dayData.hasTasks && !isSelected && (
          <View style={[styles.taskDot, { backgroundColor: NEO_COLORS.primary }]} />
        )}
        {dayData.hasTasks && isSelected && (
          <View style={[styles.taskDot, { backgroundColor: NEO_COLORS.textInverse }]} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.delay(100)} style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={[styles.headerIcon, { borderColor }]}
            >
              <Ionicons name="arrow-back" size={24} color={textColor} />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={[styles.monthTitle, { color: textColor }]}>{monthName}</Text>
              <Text style={[styles.subtitle, { color: NEO_COLORS.textSecondary }]}>
                {selectedTasks.length} tasks on {dayjs(selectedDate).format('MMM D')}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleAddTask}
              style={[styles.headerIcon, { borderColor, backgroundColor: NEO_COLORS.primary }]}
            >
              <Ionicons name="add" size={24} color={NEO_COLORS.textInverse} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Month Navigation */}
        <Animated.View entering={SlideInRight.delay(200)} style={styles.monthNav}>
          <TouchableOpacity
            onPress={handlePreviousMonth}
            style={[styles.monthNavButton, { borderColor }]}
          >
            <Ionicons name="chevron-back" size={20} color={textColor} />
          </TouchableOpacity>
          <Text style={[styles.monthNavText, { color: textColor }]}>{monthName}</Text>
          <TouchableOpacity
            onPress={handleNextMonth}
            style={[styles.monthNavButton, { borderColor }]}
          >
            <Ionicons name="chevron-forward" size={20} color={textColor} />
          </TouchableOpacity>
        </Animated.View>

        {/* Calendar Grid */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.calendarSection}>
          <BentoCard size="md" style={styles.calendarCard}>
            {/* Week Day Headers */}
            <View style={styles.weekDaysRow}>
              {weekDays.map((day, index) => (
                <View key={index} style={styles.weekDayCell}>
                  <Text style={[styles.weekDayText, { color: NEO_COLORS.textSecondary }]}>
                    {day}
                  </Text>
                </View>
              ))}
            </View>

            {/* Days Grid */}
            <View style={styles.daysGrid}>{calendarData.map(renderDayCell)}</View>
          </BentoCard>
        </Animated.View>

        {/* Selected Date Tasks */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.tasksSection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            {dayjs(selectedDate).format('dddd, MMM D')}
          </Text>

          {selectedTasks.length === 0 ? (
            <BentoCard size="md" style={styles.emptyCard}>
              <View style={styles.emptyContent}>
                <View style={[styles.emptyIcon, { backgroundColor: `${NEO_COLORS.primary}15` }]}>
                  <Ionicons name="calendar-outline" size={40} color={NEO_COLORS.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: textColor }]}>No quests</Text>
                <Text style={[styles.emptyMessage, { color: NEO_COLORS.textSecondary }]}>
                  Nothing scheduled for this day
                </Text>
              </View>
            </BentoCard>
          ) : (
            <View style={styles.taskList}>
              {selectedTasks.map((task, index) => {
                const categoryColor = getCategoryColor(task.category);
                const categoryConfig = getCategoryConfig(task.category);

                return (
                  <BentoCard
                    key={task.id}
                    customColor={task.completed ? NEO_COLORS.textTertiary : categoryColor}
                    size="md"
                    style={styles.taskCard}
                    onPress={() => handleTaskPress(task)}
                  >
                    <View style={styles.taskContent}>
                      <NeoCheckbox
                        checked={task.completed}
                        onToggle={() =>
                          handleToggleComplete(task.id)
                        }
                        size="sm"
                      />
                      <View style={styles.taskInfo}>
                        <Text
                          style={[
                            styles.taskTitle,
                            { color: NEO_COLORS.textPrimary },
                            task.completed && styles.taskCompleted,
                          ]}
                          numberOfLines={1}
                        >
                          {task.title}
                        </Text>
                        <View style={styles.taskMeta}>
                          <Text style={styles.taskCategory}>
                            {categoryConfig.label.toUpperCase()}
                          </Text>
                          {task.dueTime && (
                            <Text style={styles.taskTime}>{task.dueTime}</Text>
                          )}
                        </View>
                      </View>
                    </View>
                  </BentoCard>
                );
              })}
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
    paddingHorizontal: CALENDAR_PADDING,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerCenter: {
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 28,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  monthNavButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: NEO_BORDERS.base,
    alignItems: 'center',
    justifyContent: 'center',
    ...NEO_SHADOWS.soft,
  },
  monthNavText: {
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  calendarSection: {
    marginBottom: 24,
  },
  calendarCard: {
    padding: 16,
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: NEO_BORDERS.thin,
    borderBottomColor: NEO_COLORS.borderLight,
  },
  weekDayCell: {
    width: DAY_SIZE,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: DAY_SIZE,
    height: DAY_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: NEO_RADIUS.md,
    marginBottom: 4,
  },
  todayCell: {
    backgroundColor: NEO_COLORS.primary,
    borderWidth: NEO_BORDERS.base,
    borderColor: NEO_COLORS.border,
    ...NEO_SHADOWS.soft,
  },
  selectedCell: {
    borderWidth: NEO_BORDERS.base,
    borderColor: NEO_COLORS.border,
    ...NEO_SHADOWS.soft,
  },
  otherMonthCell: {
    opacity: 0.3,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
  },
  taskDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
  tasksSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.05,
    marginBottom: 12,
    marginLeft: 4,
  },
  emptyCard: {
    padding: 24,
  },
  emptyContent: {
    alignItems: 'center',
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptyMessage: {
    fontSize: 13,
    textAlign: 'center',
  },
  taskList: {
    gap: 12,
  },
  taskCard: {
    padding: 16,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskInfo: {
    flex: 1,
    marginLeft: 12,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  taskCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.5)',
    textTransform: 'uppercase',
  },
  taskTime: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(0,0,0,0.4)',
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

export default CalendarScreen;
