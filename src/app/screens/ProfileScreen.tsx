import React, { useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, SlideInRight } from 'react-native-reanimated';

import { RootStackParamList, Category } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useCategoryStore } from '../../store/categoryStore';
import { useGamificationStore } from '../../store/gamificationStore';
import { useTheme, NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS } from '../../theme';
import BentoCard from '../components/neo/BentoCard';
import StreakBadge from '../components/neo/StreakBadge';
import XPBadge from '../components/neo/XPBadge';
import RankBadge from '../components/neo/RankBadge';
import ProgressRing from '../components/neo/ProgressRing';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { tasks } = useTaskStore();
  const { hapticFeedback } = useSettingsStore();
  const { customCategories, getCategoryConfig } = useCategoryStore();
  const gamification = useGamificationStore();

  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
  const bgColor = isDark ? NEO_COLORS.backgroundDark : NEO_COLORS.backgroundLight;
  const textColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary;
  const surfaceColor = isDark ? NEO_COLORS.surfaceDark : NEO_COLORS.surfaceLight;

  const stats = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    const pending = tasks.filter((t) => !t.completed).length;
    const today = new Date().toISOString().split('T')[0];
    const completedToday = tasks.filter(
      (t) => t.completed && t.dueDate === today
    ).length;
    const totalToday = tasks.filter((t) => t.dueDate === today).length;

    return {
      completed,
      pending,
      completedToday,
      totalToday,
      percentage: totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0,
    };
  }, [tasks]);

  const categoriesWithTasks = useMemo(() => {
    const openTasks = tasks.filter((task) => !task.completed);
    const grouped: Record<string, typeof openTasks> = {};

    openTasks.forEach((task) => {
      const cat = task.category || 'other';
      if (!grouped[cat]) {
        grouped[cat] = [];
      }
      grouped[cat].push(task);
    });

    return Object.entries(grouped)
      .map(([category, categoryTasks]) => {
        const config = getCategoryConfig(category);
        return {
          category: category as Category,
          count: categoryTasks.length,
          config,
          completed: tasks.filter(
            (t) => t.category === category && t.completed
          ).length,
          total: tasks.filter((t) => t.category === category).length,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [tasks, getCategoryConfig]);

  const handleSettings = useCallback(() => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate('Settings');
  }, [hapticFeedback, navigation]);

  const handleAddTask = useCallback(() => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    navigation.navigate('TaskDetail', {});
  }, [hapticFeedback, navigation]);

  const handleCategoryPress = useCallback(
    (category: Category) => {
      if (hapticFeedback) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      navigation.navigate('CategoryDetail', { category });
    },
    [hapticFeedback, navigation]
  );

  const getCategoryColor = (category: string): string => {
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeIn.delay(100)} style={styles.header}>
          <TouchableOpacity
            onPress={handleSettings}
            style={[styles.avatar, { borderColor, backgroundColor: NEO_COLORS.primary }]}
          >
            <Ionicons name="person" size={28} color={NEO_COLORS.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>LEVEL UP DAILY</Text>
            <Text style={[styles.headerTitle, { color: textColor }]}>Your Growth</Text>
          </View>
          <TouchableOpacity
            style={[styles.headerIcon, { borderColor }]}
            onPress={handleSettings}
          >
            <Ionicons name="medal" size={24} color={NEO_COLORS.primary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Hero Stats Grid */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.heroGrid}>
          {/* Main Progress Card */}
          <BentoCard variant="primary" size="lg" style={styles.heroMain}>
            <View style={styles.heroMainContent}>
              <View style={styles.heroMainLeft}>
                <Text style={styles.heroLabel}>DAILY RANK</Text>
                <Text style={styles.heroPercentage}>
                  {stats.percentage}%
                </Text>
                <Text style={styles.heroSubtext}>DONE</Text>
              </View>
              <View style={styles.heroMainRight}>
                <ProgressRing
                  percentage={stats.percentage}
                  size={80}
                  strokeWidth={8}
                  showPercentage={false}
                />
              </View>
            </View>
            <View style={styles.heroProgress}>
              <View style={styles.heroProgressTrack}>
                <View
                  style={[
                    styles.heroProgressFill,
                    { width: `${stats.percentage}%` },
                  ]}
                />
              </View>
            </View>
            <Text style={styles.heroMilestone}>
              Next: "{gamification.rank}" Badge
            </Text>
          </BentoCard>

          {/* Streak Card */}
          <BentoCard customColor={NEO_COLORS.accentGold} size="md" style={styles.streakCard}>
            <View style={styles.streakContent}>
              <Ionicons name="flame" size={32} color={NEO_COLORS.error} />
              <Text style={styles.streakValue}>{gamification.streak}</Text>
              <Text style={styles.streakLabel}>DAY STREAK</Text>
            </View>
          </BentoCard>
        </Animated.View>

        {/* XP and Rank Row */}
        <Animated.View entering={SlideInRight.delay(300)} style={styles.statsRow}>
          <BentoCard size="md" style={styles.statCard}>
            <View style={styles.statContent}>
              <Ionicons name="star" size={24} color={NEO_COLORS.primary} />
              <View style={styles.statInfo}>
                <Text style={[styles.statValue, { color: textColor }]}>
                  {gamification.xp}
                </Text>
                <Text style={styles.statLabel}>XP TODAY</Text>
              </View>
            </View>
          </BentoCard>

          <BentoCard size="md" style={styles.statCard}>
            <View style={styles.statContent}>
              <Ionicons name="trophy" size={24} color={NEO_COLORS.accentGold} />
              <View style={styles.statInfo}>
                <Text style={[styles.statValue, { color: textColor }]}>
                  {stats.completed}
                </Text>
                <Text style={styles.statLabel}>CRUSHED</Text>
              </View>
            </View>
          </BentoCard>
        </Animated.View>

        {/* Time Period Toggle */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.toggleSection}>
          <BentoCard size="sm" style={styles.toggleCard}>
            <View style={styles.toggleRow}>
              {['WEEK', 'MONTH', 'YEAR'].map((period, index) => (
                <TouchableOpacity
                  key={period}
                  style={[
                    styles.toggleButton,
                    index === 0 && {
                      backgroundColor: NEO_COLORS.primary,
                      borderColor: borderColor,
                      ...NEO_SHADOWS.soft,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      { color: index === 0 ? NEO_COLORS.textInverse : textColor },
                    ]}
                  >
                    {period}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </BentoCard>
        </Animated.View>

        {/* Categories Section */}
        <Animated.View entering={FadeInDown.delay(500)} style={styles.categoriesSection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>CATEGORIES</Text>

          {categoriesWithTasks.length > 0 ? (
            <View style={styles.categoriesList}>
              {categoriesWithTasks.map((item, index) => {
                const categoryColor = getCategoryColor(item.category);
                const progress =
                  item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;

                return (
                  <BentoCard
                    key={item.category}
                    size="md"
                    style={styles.categoryCard}
                    onPress={() => handleCategoryPress(item.category)}
                  >
                    <View style={styles.categoryContent}>
                      <View
                        style={[
                          styles.categoryIcon,
                          { backgroundColor: categoryColor },
                        ]}
                      >
                        <Ionicons
                          name={item.config.icon as any}
                          size={20}
                          color={NEO_COLORS.textPrimary}
                        />
                      </View>
                      <View style={styles.categoryInfo}>
                        <View style={styles.categoryHeader}>
                          <Text style={[styles.categoryName, { color: textColor }]}>
                            {item.config.label.toUpperCase()}
                          </Text>
                          <Text style={[styles.categoryProgress, { color: NEO_COLORS.primary }]}>
                            {progress}%
                          </Text>
                        </View>
                        <View style={styles.categoryProgressBar}>
                          <View
                            style={[
                              styles.categoryProgressFill,
                              { width: `${progress}%`, backgroundColor: NEO_COLORS.primary },
                            ]}
                          />
                        </View>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={NEO_COLORS.textSecondary}
                      />
                    </View>
                  </BentoCard>
                );
              })}
            </View>
          ) : (
            <BentoCard size="md" style={styles.emptyCard}>
              <View style={styles.emptyContent}>
                <Ionicons name="folder-open-outline" size={40} color={NEO_COLORS.textSecondary} />
                <Text style={[styles.emptyTitle, { color: textColor }]}>No Categories</Text>
                <Text style={[styles.emptyMessage, { color: NEO_COLORS.textSecondary }]}>
                  Complete some tasks to see category progress
                </Text>
              </View>
            </BentoCard>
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
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 20,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: NEO_BORDERS.base,
    alignItems: 'center',
    justifyContent: 'center',
    ...NEO_SHADOWS.softLift,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerLabel: {
    color: NEO_COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.15,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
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
  heroGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  heroMain: {
    flex: 2,
    padding: 20,
  },
  heroMainContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  heroMainLeft: {
    flex: 1,
  },
  heroMainRight: {
    marginLeft: 16,
  },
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
    fontWeight: '900',
    lineHeight: 48,
  },
  heroSubtext: {
    color: NEO_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  heroProgress: {
    marginBottom: 8,
  },
  heroProgressTrack: {
    height: 10,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 5,
    borderWidth: NEO_BORDERS.base,
    borderColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    backgroundColor: NEO_COLORS.accentGold,
    borderRadius: 3,
  },
  heroMilestone: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.05,
  },
  streakCard: {
    flex: 1,
    padding: 16,
  },
  streakContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakValue: {
    fontSize: 32,
    fontWeight: '900',
    color: NEO_COLORS.textPrimary,
    marginTop: 4,
  },
  streakLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: NEO_COLORS.textPrimary,
    letterSpacing: 0.1,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statInfo: {
    marginLeft: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: NEO_COLORS.textSecondary,
    letterSpacing: 0.05,
    marginTop: 2,
  },
  toggleSection: {
    marginBottom: 20,
  },
  toggleCard: {
    padding: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: NEO_RADIUS.button,
    borderWidth: NEO_BORDERS.base,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  categoriesSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.15,
    marginBottom: 12,
    marginLeft: 4,
  },
  categoriesList: {
    gap: 12,
  },
  categoryCard: {
    padding: 16,
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: NEO_BORDERS.base,
    borderColor: NEO_COLORS.border,
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.05,
  },
  categoryProgress: {
    fontSize: 11,
    fontWeight: '800',
  },
  categoryProgressBar: {
    height: 8,
    backgroundColor: NEO_COLORS.borderLight,
    borderRadius: 4,
    borderWidth: NEO_BORDERS.thin,
    borderColor: NEO_COLORS.border,
    overflow: 'hidden',
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  emptyCard: {
    padding: 24,
  },
  emptyContent: {
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  emptyMessage: {
    fontSize: 13,
    textAlign: 'center',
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
    ...NEO_SHADOWS.softLift,
  },
});

export default ProfileScreen;
