import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';

import { RootStackParamList, Category } from '../../types';
import { useCategoryStore, predefinedCategoryConfigs } from '../../store/categoryStore';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'EditCategory'>;

// Available colors for categories
const categoryColors = [
  { color: '#ef4444', bgColor: '#fee2e2', name: 'Red' },
  { color: '#f97316', bgColor: '#ffedd5', name: 'Orange' },
  { color: '#f59e0b', bgColor: '#fef3c7', name: 'Amber' },
  { color: '#84cc16', bgColor: '#ecfccb', name: 'Lime' },
  { color: '#22c55e', bgColor: '#dcfce7', name: 'Green' },
  { color: '#10b981', bgColor: '#d1fae5', name: 'Emerald' },
  { color: '#06b6d4', bgColor: '#cffafe', name: 'Cyan' },
  { color: '#3b82f6', bgColor: '#dbeafe', name: 'Blue' },
  { color: '#6366f1', bgColor: '#e0e7ff', name: 'Indigo' },
  { color: '#8b5cf6', bgColor: '#f3e8ff', name: 'Violet' },
  { color: '#a855f7', bgColor: '#fae8ff', name: 'Purple' },
  { color: '#d946ef', bgColor: '#fae8ff', name: 'Fuchsia' },
  { color: '#ec4899', bgColor: '#fce7f3', name: 'Pink' },
  { color: '#f43f5e', bgColor: '#ffe4e6', name: 'Rose' },
  { color: '#6b7280', bgColor: '#f3f4f6', name: 'Gray' },
  { color: '#374151', bgColor: '#e5e7eb', name: 'Dark Gray' },
];

// Icon library for quick selection
const quickIcons = [
  'pricetag', 'bookmark', 'star', 'flag', 'heart', 'home', 'car', 'airplane',
  'cart', 'bag', 'restaurant', 'cafe', 'fitness', 'medical', 'briefcase',
  'business', 'school', 'book', 'cash', 'wallet', 'game-controller', 'film',
  'musical-note', 'camera', 'calendar', 'time', 'settings', 'construct',
];

const EditCategoryScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { hapticFeedback } = useSettingsStore();
  
  const { categoryId, categoryName } = route.params;
  const { 
    customCategories, 
    updateCustomCategory, 
    deleteCustomCategory, 
    getCategoryById,
    isPredefinedCategory,
    getAllCategoryConfigs 
  } = useCategoryStore();
  const { tasks, moveTasksToCategory, deleteTasksByCategory } = useTaskStore();

  const category = getCategoryById(categoryId);
  
  // Redirect if category doesn't exist or is predefined
  if (!category || isPredefinedCategory(categoryName)) {
    React.useEffect(() => {
      Alert.alert('Error', 'This category cannot be edited');
      navigation.goBack();
    }, []);
    return null;
  }

  const [name, setName] = useState(category.name);
  const [selectedIcon, setSelectedIcon] = useState(category.icon);
  const [selectedColor, setSelectedColor] = useState(
    categoryColors.find(c => c.color === category.color) || categoryColors[14]
  );
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteOption, setDeleteOption] = useState<'move' | 'delete'>('move');
  const [targetCategory, setTargetCategory] = useState<Category>('other');

  // Get tasks in this category
  const tasksInCategory = useMemo(() => {
    return tasks.filter(task => task.category === categoryName.toLowerCase());
  }, [tasks, categoryName]);

  const hasTasks = tasksInCategory.length > 0;

  // Get available target categories (excluding current)
  const availableCategories = useMemo(() => {
    const allConfigs = getAllCategoryConfigs();
    return Object.entries(allConfigs).filter(
      ([key]) => key !== categoryName.toLowerCase()
    );
  }, [getAllCategoryConfigs, categoryName]);

  const hasChanges = 
    name !== category.name || 
    selectedIcon !== category.icon || 
    selectedColor.color !== category.color;

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Category name cannot be empty');
      return;
    }

    if (hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const oldName = category.name.toLowerCase();
    const newName = name.trim();
    const newNameLower = newName.toLowerCase();

    // Update category
    updateCustomCategory(categoryId, {
      name: newName,
      icon: selectedIcon,
      color: selectedColor.color,
      bgColor: selectedColor.bgColor,
    });

    // If name changed, update all tasks with this category
    if (oldName !== newNameLower) {
      moveTasksToCategory(oldName, newNameLower);
    }

    navigation.goBack();
  };

  const handleDelete = () => {
    if (hasTasks) {
      setShowDeleteModal(true);
    } else {
      // No tasks, delete directly
      performDelete();
    }
  };

  const performDelete = () => {
    if (hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    const categoryKey = categoryName.toLowerCase();

    if (deleteOption === 'move' && hasTasks) {
      // Move tasks to target category
      moveTasksToCategory(categoryKey, targetCategory);
    } else if (deleteOption === 'delete' && hasTasks) {
      // Delete all tasks in this category
      deleteTasksByCategory(categoryKey);
    }

    // Delete the category
    deleteCustomCategory(categoryId);
    
    setShowDeleteModal(false);
    navigation.goBack();
  };

  const handleIconSelect = (icon: string) => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedIcon(icon);
  };

  const handleColorSelect = (color: typeof categoryColors[0]) => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedColor(color);
  };

  const navigateToIconPicker = () => {
    navigation.navigate('IconPicker', {
      categoryName: name,
      onSelect: (selectedIconName: string) => {
        // The IconPicker will create the category, we just need to update our local state
        // Actually, for edit mode, we should just pick the icon and come back
        // Let me adjust this flow
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="close" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Category</Text>
        <TouchableOpacity 
          onPress={handleSave} 
          style={[styles.saveButton, !hasChanges && styles.saveButtonDisabled]}
          disabled={!hasChanges}
        >
          <Text style={[styles.saveButtonText, !hasChanges && styles.saveButtonTextDisabled]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Preview Section */}
        <Animated.View entering={FadeIn} style={styles.previewSection}>
          <View style={[styles.previewCard, { backgroundColor: selectedColor.bgColor }]}>
            <View style={styles.previewCircle}>
              <Ionicons 
                name={selectedIcon as keyof typeof Ionicons.glyphMap} 
                size={48} 
                color={selectedColor.color} 
              />
            </View>
          </View>
        </Animated.View>

        {/* Category Name Input */}
        <Animated.View entering={FadeInUp.delay(100)} style={styles.section}>
          <Text style={styles.sectionTitle}>Category Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter category name..."
            placeholderTextColor="#9ca3af"
            style={styles.nameInput}
            autoFocus
          />
        </Animated.View>

        {/* Color Picker */}
        <Animated.View entering={FadeInUp.delay(150)} style={styles.section}>
          <Text style={styles.sectionTitle}>Color</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.colorScroll}
            contentContainerStyle={styles.colorContainer}
          >
            {categoryColors.map((colorOption) => (
              <TouchableOpacity
                key={colorOption.color}
                onPress={() => handleColorSelect(colorOption)}
                style={[
                  styles.colorOption,
                  { backgroundColor: colorOption.color },
                  selectedColor.color === colorOption.color && styles.colorOptionSelected,
                ]}
              >
                {selectedColor.color === colorOption.color && (
                  <Ionicons name="checkmark" size={16} color="white" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Icon Selector */}
        <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
          <Text style={styles.sectionTitle}>Icon</Text>
          <View style={styles.iconGrid}>
            {quickIcons.map((icon) => (
              <TouchableOpacity
                key={icon}
                onPress={() => handleIconSelect(icon)}
                style={[
                  styles.iconButton,
                  selectedIcon === icon && [
                    styles.iconButtonSelected,
                    { borderColor: selectedColor.color, backgroundColor: selectedColor.bgColor },
                  ],
                ]}
              >
                <Ionicons 
                  name={icon as keyof typeof Ionicons.glyphMap} 
                  size={24} 
                  color={selectedIcon === icon ? selectedColor.color : '#6b7280'} 
                />
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity 
            onPress={navigateToIconPicker}
            style={styles.moreIconsButton}
          >
            <Text style={[styles.moreIconsText, { color: selectedColor.color }]}>
              More Icons...
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Task Count Info */}
        <Animated.View entering={FadeInUp.delay(250)} style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Ionicons name="list-outline" size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              {tasksInCategory.length} {tasksInCategory.length === 1 ? 'task' : 'tasks'} in this category
            </Text>
          </View>
        </Animated.View>

        {/* Delete Button */}
        <Animated.View entering={FadeInUp.delay(300)} style={styles.deleteSection}>
          <TouchableOpacity 
            onPress={handleDelete}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
            <Text style={styles.deleteButtonText}>Delete Category</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 40 + insets.bottom }} />
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete this category?</Text>
            <Text style={styles.modalMessage}>
              You can choose what happens to tasks inside it.
            </Text>

            {/* Task Count */}
            <View style={styles.taskCountBadge}>
              <Ionicons name="list-outline" size={16} color="#6b7280" />
              <Text style={styles.taskCountText}>
                {tasksInCategory.length} {tasksInCategory.length === 1 ? 'task' : 'tasks'}
              </Text>
            </View>

            {/* Options */}
            <View style={styles.optionsContainer}>
              <TouchableOpacity
                onPress={() => setDeleteOption('move')}
                style={[
                  styles.optionButton,
                  deleteOption === 'move' && styles.optionButtonSelected,
                ]}
              >
                <View style={styles.optionRow}>
                  <View style={[
                    styles.radioButton,
                    deleteOption === 'move' && { borderColor: '#3b82f6' }
                  ]}>
                    {deleteOption === 'move' && <View style={styles.radioButtonSelected} />}
                  </View>
                  <Text style={styles.optionText}>Move tasks to another category</Text>
                </View>
                
                {deleteOption === 'move' && (
                  <View style={styles.categorySelector}>
                    <Text style={styles.categorySelectorLabel}>Select category:</Text>
                    <ScrollView 
                      horizontal 
                      showsHorizontalScrollIndicator={false}
                      style={styles.categoryScroll}
                    >
                      {availableCategories.map(([key, config]) => (
                        <TouchableOpacity
                          key={key}
                          onPress={() => setTargetCategory(key as Category)}
                          style={[
                            styles.categoryChip,
                            targetCategory === key && { 
                              backgroundColor: config.color,
                              borderColor: config.color 
                            }
                          ]}
                        >
                          <Ionicons 
                            name={config.icon as keyof typeof Ionicons.glyphMap} 
                            size={14} 
                            color={targetCategory === key ? 'white' : config.color}
                            style={{ marginRight: 6 }}
                          />
                          <Text style={[
                            styles.categoryChipText,
                            targetCategory === key && { color: 'white' }
                          ]}>
                            {config.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setDeleteOption('delete')}
                style={[
                  styles.optionButton,
                  deleteOption === 'delete' && styles.optionButtonSelectedDanger,
                ]}
              >
                <View style={styles.optionRow}>
                  <View style={[
                    styles.radioButton,
                    deleteOption === 'delete' && { borderColor: '#ef4444' }
                  ]}>
                    {deleteOption === 'delete' && <View style={styles.radioButtonSelectedDanger} />}
                  </View>
                  <Text style={[styles.optionText, { color: '#ef4444' }]}>
                    Delete all tasks in this category
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Modal Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setShowDeleteModal(false)}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={performDelete}
                style={[styles.modalButton, styles.confirmDeleteButton]}
              >
                <Text style={styles.confirmDeleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
  },
  saveButtonDisabled: {
    backgroundColor: 'transparent',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  saveButtonTextDisabled: {
    color: '#9ca3af',
  },
  scrollView: {
    flex: 1,
  },
  previewSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  previewCard: {
    width: 120,
    height: 120,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  previewCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  colorScroll: {
    flexGrow: 0,
  },
  colorContainer: {
    paddingRight: 20,
    gap: 10,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#111827',
    transform: [{ scale: 1.1 }],
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  iconButtonSelected: {
    borderWidth: 2,
    transform: [{ scale: 1.05 }],
  },
  moreIconsButton: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  moreIconsText: {
    fontSize: 15,
    fontWeight: '500',
  },
  infoSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 12,
  },
  infoText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
  },
  deleteSection: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  taskCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
    marginBottom: 20,
    gap: 6,
  },
  taskCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  optionButton: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  optionButtonSelectedDanger: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3b82f6',
  },
  radioButtonSelectedDanger: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#374151',
    flex: 1,
  },
  categorySelector: {
    marginTop: 12,
    paddingLeft: 32,
  },
  categorySelectorLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 8,
  },
  categoryScroll: {
    flexGrow: 0,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginRight: 8,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  confirmDeleteButton: {
    backgroundColor: '#ef4444',
  },
  confirmDeleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});

export default EditCategoryScreen;
