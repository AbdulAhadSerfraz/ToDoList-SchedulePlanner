import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, SlideInRight } from 'react-native-reanimated';

import { RootStackParamList, Task } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useGamificationStore } from '../../store/gamificationStore';
import { useTaskOperations } from '../../hooks/useTaskOperations';
import { useTheme, NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_TYPOGRAPHY } from '../../theme';
import BentoCard from '../components/neo/BentoCard';
import NeoCheckbox from '../components/neo/NeoCheckbox';
import RankBadge from '../components/neo/RankBadge';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const TodayScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { tasks, getTodayAllTasks, getTodayProgress, getOverdueTasks } = useTaskStore();
  const { hapticFeedback, notificationsEnabled } = useSettingsStore();
  const gamification = useGamificationStore();
  const { completeTask } = useTaskOperations();
  const [refreshing, setRefreshing] = useState(false);

  const todayStr = useMemo(() => dayjs().format('YYYY-MM-DD'), []);
  const todayAllTasks = useMemo(() => getTodayAllTasks(), [tasks, getTodayAllTasks]);
  const overdueTasks = useMemo(() => getOverdueTasks(), [tasks, getOverdueTasks]);
  const progress = useMemo(() => getTodayProgress(), [tasks, getTodayProgress]);

  const incompleteTodayTasks = useMemo(
    () => todayAllTasks.filter((t) => !t.completed),
    [todayAllTasks]
  );

  useEffect(() => {
    gamification.updateStreak();
    gamification.resetDailyStats();
  }, [gamification]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleAddTask = useCallback(() => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    navigation.navigate('TaskDetail', { date: todayStr });
  }, [hapticFeedback, navigation, todayStr]);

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

  const handleNavigateSettings = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const getGreeting = useCallback(() => {
    const hour = dayjs().hour();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  const getPriorityValue = useCallback((priority: string): 'low' | 'medium' | 'high' => {
    if (priority === 'high') return 'high';
    if (priority === 'medium') return 'medium';
    return 'low';
  }, []);

  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
  const bgColor = isDark ? NEO_COLORS.backgroundDark : NEO_COLORS.backgroundLight;
  const textColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary;
  const surfaceColor = isDark ? NEO_COLORS.surfaceDark : NEO_COLORS.surfaceLight;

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
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={handleNavigateSettings} style={styles.avatar}>
              <Ionicons name="person" size={24} color={NEO_COLORS.textInverse} />
            </TouchableOpacity>
            <View>
              <Text style={[styles.greeting, { color: NEO_COLORS.textSecondary }]}>{getGreeting()}</Text>
              <Text style={[styles.title, { color: textColor }]}>Hey, Champ! ⚡</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: surfaceColor }]}
          >
            <Ionicons
              name={notificationsEnabled ? 'notifications' : 'notifications-off'}
              size={22}
              color={NEO_COLORS.primary}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Hero Progress Card */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.heroSection}>
          <BentoCard variant="primary" size="lg" style={styles.heroCard}>
            <View style={styles.heroContent}>
              <View style={styles.heroTop}>
                <View style={styles.heroLeft}>
                  <Text style={styles.heroLabel}>DAILY RANK</Text>
                  <Text style={styles.heroPercentage}>{progress.percentage}%</Text>
                  <Text style={styles.heroSubtext}>CRUSHED</Text>
                </View>
                <View style={styles.heroRight}>
                  <RankBadge rank={gamification.rank} level={gamification.level} size="md" variant="filled" />
                </View>
              </View>
              {/* Progress Bar - WHITE fill on primary */}
              <View style={styles.progressContainer}>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${progress.percentage}%` },
                    ]}
                  />
                </View>
              </View>
              <Text style={styles.heroMotivation}>
                {progress.percentage >= 100
                  ? "You're absolutely killing it today!"
                  : `${progress.total - progress.completed} tasks to go!`}
              </Text>
            </View>
          </BentoCard>
        </Animated.View>

        {/* Stats Row */}
        <Animated.View entering={SlideInRight.delay(300)} style={styles.statsRow}>
          {/* Streak Card */}
          <BentoCard
            customColor={NEO_COLORS.accentGold}
            size="md"
            style={styles.statCard}
          >
            <View style={styles.statContent}>
              <Ionicons name="flame" size={28} color={NEO_COLORS.error} />
              <Text style={styles.statValue}>{gamification.streak}</Text>
              <Text style={styles.statLabel}>DAY STREAK</Text>
            </View>
          </BentoCard>

          {/* XP Card */}
          <BentoCard size="md" style={styles.statCard}>
            <View style={styles.statContent}>
              <Ionicons name="star" size={28} color={NEO_COLORS.primary} />
              <Text style={[styles.statValue, { color: textColor }]}>{gamification.xp}</Text>
              <Text style={[styles.statLabel, { color: NEO_COLORS.textSecondary }]}>XP TODAY</Text>
            </View>
          </BentoCard>
        </Animated.View>

        {/* Overdue Tasks */}
        {overdueTasks.length > 0 && (
          <Animated.View entering={FadeInDown.delay(400)} style={styles.section}>
            <BentoCard variant="error" size="md" style={styles.overdueCard}>
              <View style={styles.overdueHeader}>
                <View style={styles.overdueTitleRow}>
                  <Ionicons name="warning" size={20} color={NEO_COLORS.textInverse} />
                  <Text style={styles.overdueTitle}>Catch Up! ⏰</Text>
                </View>
                <View style={styles.overdueBadge}>
                  <Text style={styles.overdueBadgeText}>URGENT</Text>
                </View>
              </View>
              <Text style={styles.overdueCount}>{overdueTasks.length} overdue task{overdueTasks.length > 1 ? 's' : ''}</Text>
            </BentoCard>
          </Animated.View>
        )}

        {/* Quest Log (Today's Tasks) */}
        <Animated.View entering={FadeInDown.delay(500)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Today's Focus</Text>
              <Text style={[styles.sectionSubtitle, { color: NEO_COLORS.textSecondary }]}>
                {incompleteTodayTasks.length} ACTIVE MISSIONS
              </Text>
            </View>
            <TouchableOpacity style={[styles.filterButton, { backgroundColor: surfaceColor }]}>
              <Text style={[styles.filterButtonText, { color: textColor }]}>VIEW ALL</Text>
            </TouchableOpacity>
          </View>

          {incompleteTodayTasks.length === 0 ? (
            <BentoCard size="lg" style={styles.emptyCard}>
              <View style={styles.emptyContent}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="rocket" size={40} color={NEO_COLORS.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: textColor }]}>All Clear!</Text>
                <Text style={[styles.emptyMessage, { color: NEO_COLORS.textSecondary }]}>
                  No quests left for today. Time to relax or plan ahead!
                </Text>
              </View>
            </BentoCard>
          ) : (
            <View style={styles.taskList}>
              {incompleteTodayTasks.map((task, index) => (
                <BentoCard
                  key={task.id}
                  size="md"
                  style={styles.taskCard}
                  onPress={() => handleTaskPress(task)}
                >
                  <View style={styles.taskContent}>
                    <NeoCheckbox
                      checked={task.completed}
                      onToggle={() => handleToggleComplete(task.id)}
                      size="md"
                    />
                    <View style={styles.taskInfo}>
                      <Text
                        style={[
                          styles.taskTitle,
                          { color: textColor },
                          task.completed && styles.taskTitleCompleted,
                        ]}
                        numberOfLines={1}
                      >
                        {task.title}
                      </Text>
                      <Text style={[styles.taskMeta, { color: NEO_COLORS.textSecondary }]}>
                        {task.category.toUpperCase()} {task.dueTime ? `• ${task.dueTime}` : ''}
                      </Text>
                    </View>
                    <Ionicons name="reorder-two" size={20} color={NEO_COLORS.textTertiary} />
                  </View>
                </BentoCard>
              ))}
            </View>
          )}
        </Animated.View>

        {/* Bottom Spacing */}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* FAB */}
      <Animated.View
        entering={FadeIn.delay(600)}
        style={[styles.fabContainer, { bottom: 90 + insets.bottom }]}
      >
        <TouchableOpacity onPress={handleAddTask} style={styles.fab}>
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
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: NEO_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    ...NEO_SHADOWS.softLift,
  },
  greeting: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...NEO_SHADOWS.soft,
  },
  heroSection: {
    marginBottom: 16,
  },
  heroCard: {
    padding: 24,
  },
  heroContent: {
    flex: 1,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  heroLeft: {
    flex: 1,
  },
  heroRight: {},
  heroLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.15,
    marginBottom: 4,
  },
  heroPercentage: {
    color: NEO_COLORS.textInverse,
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 48,
  },
  heroSubtext: {
    color: NEO_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: NEO_COLORS.textInverse,
  },
  heroMotivation: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 20,
  },
  statContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800',
    marginTop: 8,
    color: NEO_COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.1,
    marginTop: 4,
    color: NEO_COLORS.textPrimary,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  sectionSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.05,
    marginTop: 2,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: NEO_RADIUS.button,
  },
  filterButtonText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  overdueCard: {
    padding: 16,
  },
  overdueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  overdueTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  overdueTitle: {
    color: NEO_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '800',
  },
  overdueBadge: {
    backgroundColor: NEO_COLORS.textInverse,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: NEO_RADIUS.button,
  },
  overdueBadgeText: {
    color: NEO_COLORS.error,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  overdueCount: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '600',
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
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  taskMeta: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.05,
  },
  emptyCard: {
    padding: 32,
  },
  emptyContent: {
    alignItems: 'center',
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: NEO_COLORS.primary10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: NEO_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...NEO_SHADOWS.fab,
  },
});

export default TodayScreen;
