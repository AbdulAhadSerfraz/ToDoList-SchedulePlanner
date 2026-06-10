import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { RootStackParamList, Category, PredefinedCategory } from '../../types';
import { useCategoryStore, predefinedCategoryConfigs } from '../../store/categoryStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTheme } from '../../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'CategoryList'>;

const predefinedOrder: PredefinedCategory[] = ['personal', 'work', 'shopping', 'health', 'other'];

const CategoryListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { hapticFeedback } = useSettingsStore();
  
  const { 
    customCategories, 
    getCategoryConfig, 
    isPredefinedCategory,
    getCategoryByName 
  } = useCategoryStore();

  const { mode, onSelect } = route.params;
  const isEditMode = mode === 'edit';

  const categories = useMemo(() => {
    const result: Array<{
      id?: string;
      key: string;
      name: string;
      config: ReturnType<typeof getCategoryConfig>;
      isPredefined: boolean;
    }> = [];

    predefinedOrder.forEach((key) => {
      result.push({
        key,
        name: predefinedCategoryConfigs[key].label,
        config: predefinedCategoryConfigs[key],
        isPredefined: true,
      });
    });

    customCategories.forEach((cat) => {
      result.push({
        id: cat.id,
        key: cat.name.toLowerCase(),
        name: cat.name,
        config: getCategoryConfig(cat.name),
        isPredefined: false,
      });
    });

    return result;
  }, [customCategories, getCategoryConfig]);

  const handleCategoryPress = (category: typeof categories[0]) => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (isEditMode) {
      if (category.isPredefined) {
        return;
      }
      if (category.id) {
        navigation.navigate('EditCategory', {
          categoryId: category.id,
          categoryName: category.key,
        });
      }
    } else {
      if (onSelect) {
        onSelect(category.key as Category);
      }
      navigation.goBack();
    }
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { 
        backgroundColor: theme.colors.surface,
        borderBottomColor: theme.colors.border 
      }]}>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {isEditMode ? 'Edit Category' : 'Select Category'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Subtitle */}
      <View style={[styles.subtitleContainer, { 
        backgroundColor: theme.colors.surface,
        borderBottomColor: theme.colors.border 
      }]}>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {isEditMode 
            ? 'Choose a category to edit' 
            : 'Choose a category for this task'}
        </Text>
      </View>

      {/* Category List */}
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Predefined Categories Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textTertiary }]}>Default Categories</Text>
          {categories
            .filter((cat) => cat.isPredefined)
            .map((category, index) => (
              <Animated.View
                key={category.key}
                entering={FadeInUp.delay(index * 50)}
              >
                <TouchableOpacity
                  style={[
                    styles.categoryItem,
                    { 
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border 
                    },
                    isEditMode && [styles.categoryItemDisabled, { backgroundColor: theme.colors.surfaceVariant }],
                  ]}
                  onPress={() => handleCategoryPress(category)}
                  activeOpacity={isEditMode ? 1 : 0.7}
                  disabled={isEditMode}
                >
                  <View style={[
                    styles.iconContainer,
                    { backgroundColor: category.config.bgColor }
                  ]}>
                    <Ionicons
                      name={category.config.icon as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={category.config.color}
                    />
                  </View>
                  <View style={styles.categoryInfo}>
                    <Text style={[styles.categoryName, { color: theme.colors.text }]}>
                      {category.name}
                    </Text>
                    {isEditMode && (
                      <Text style={[styles.notEditableHint, { color: theme.colors.textTertiary }]}>
                        Cannot edit default categories
                      </Text>
                    )}
                  </View>
                  {!isEditMode && (
                    <Ionicons name="chevron-forward" size={20} color={theme.colors.textTertiary} />
                  )}
                </TouchableOpacity>
              </Animated.View>
            ))}
        </View>

        {/* Custom Categories Section */}
        {categories.filter((cat) => !cat.isPredefined).length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textTertiary }]}>Custom Categories</Text>
            {categories
              .filter((cat) => !cat.isPredefined)
              .map((category, index) => (
                <Animated.View
                  key={category.key}
                  entering={FadeInUp.delay((index + 5) * 50)}
                >
                  <TouchableOpacity
                    style={[styles.categoryItem, { 
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border 
                    }]}
                    onPress={() => handleCategoryPress(category)}
                    activeOpacity={0.7}
                  >
                    <View style={[
                      styles.iconContainer,
                      { backgroundColor: category.config.bgColor }
                    ]}>
                      <Ionicons
                        name={category.config.icon as keyof typeof Ionicons.glyphMap}
                        size={22}
                        color={category.config.color}
                      />
                    </View>
                    <Text style={[styles.categoryName, { color: theme.colors.text }]}>
                      {category.name}
                    </Text>
                    <View style={styles.actionContainer}>
                      {isEditMode ? (
                        <View style={[styles.editBadge, { 
                          backgroundColor: theme.colors.primaryContainer 
                        }]}>
                          <Text style={[styles.editBadgeText, { color: theme.colors.primary }]}>Edit</Text>
                        </View>
                      ) : (
                        <Ionicons name="chevron-forward" size={20} color={theme.colors.textTertiary} />
                      )}
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              ))}
          </View>
        )}

        {/* Empty State for Custom Categories */}
        {categories.filter((cat) => !cat.isPredefined).length === 0 && isEditMode && (
          <Animated.View entering={FadeInUp.delay(300)} style={styles.emptyState}>
            <Ionicons name="create-outline" size={48} color={theme.colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No custom categories</Text>
            <Text style={[styles.emptyMessage, { color: theme.colors.textSecondary }]}>
              Create custom categories from the New Task screen
            </Text>
          </Animated.View>
        )}

        <View style={{ height: 20 + insets.bottom }} />
      </ScrollView>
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
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  subtitleContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  categoryItemDisabled: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
  },
  notEditableHint: {
    fontSize: 12,
    marginTop: 2,
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  editBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 4,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default CategoryListScreen;
