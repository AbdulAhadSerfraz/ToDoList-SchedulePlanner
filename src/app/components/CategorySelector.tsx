import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category, PredefinedCategory } from '../../types';
import { useCategoryStore, predefinedCategoryConfigs } from '../../store/categoryStore';

interface CategorySelectorProps {
  selected: Category;
  onSelect: (category: Category) => void;
  isDark?: boolean;
}

const predefinedCategories: { value: PredefinedCategory; label: string; icon: any; color: string }[] = [
  { value: 'personal', label: 'Personal', icon: 'person', color: '#8b5cf6' },
  { value: 'work', label: 'Work', icon: 'briefcase', color: '#3b82f6' },
  { value: 'shopping', label: 'Shopping', icon: 'cart', color: '#f59e0b' },
  { value: 'health', label: 'Health', icon: 'heart', color: '#22c55e' },
  { value: 'other', label: 'Other', icon: 'pricetag', color: '#6b7280' },
];

const CategorySelector: React.FC<CategorySelectorProps> = ({
  selected,
  onSelect,
  isDark = false,
}) => {
  const { customCategories, addCustomCategory, getCategoryConfig } = useCategoryStore();
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Check if selected is a custom category
  const isCustomCategory = !predefinedCategoryConfigs[selected as PredefinedCategory];
  const selectedConfig = getCategoryConfig(selected);

  const handleCustomCategorySubmit = () => {
    if (customCategoryName.trim()) {
      const name = customCategoryName.trim();
      const category = addCustomCategory(name);
      if (category) {
        onSelect(category.name.toLowerCase());
      } else {
        onSelect(name.toLowerCase());
      }
      setCustomCategoryName('');
      setShowCustomModal(false);
      setIsCustomMode(false);
    }
  };

  const handleCancelCustom = () => {
    setIsCustomMode(false);
    setShowCustomModal(false);
    setCustomCategoryName('');
  };

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.container}
      >
        {/* Predefined Categories */}
        {predefinedCategories.map((category) => {
          const isSelected = selected === category.value && !isCustomMode;
          return (
            <TouchableOpacity
              key={category.value}
              onPress={() => {
                onSelect(category.value);
                setIsCustomMode(false);
              }}
              style={[
                styles.categoryButton,
                isSelected && { backgroundColor: category.color },
                !isSelected && { 
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  borderColor: isDark ? '#374151' : '#e5e7eb',
                }
              ]}
              activeOpacity={0.7}
            >
              <Ionicons
                name={category.icon}
                size={16}
                color={isSelected ? '#ffffff' : category.color}
              />
              <Text
                style={[
                  styles.categoryText,
                  isSelected && styles.categoryTextSelected,
                  !isSelected && { color: isDark ? '#d1d5db' : '#374151' }
                ]}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          );
        })}

        {/* Custom Categories */}
        {customCategories.map((category) => {
          const categoryKey = category.name.toLowerCase();
          const isSelected = selected === categoryKey && !isCustomMode;
          return (
            <TouchableOpacity
              key={category.id}
              onPress={() => {
                onSelect(categoryKey);
                setIsCustomMode(false);
              }}
              style={[
                styles.categoryButton,
                isSelected && { backgroundColor: category.color },
                !isSelected && { 
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  borderColor: isDark ? '#374151' : '#e5e7eb',
                }
              ]}
              activeOpacity={0.7}
            >
              <Ionicons
                name={category.icon as keyof typeof Ionicons.glyphMap}
                size={16}
                color={isSelected ? '#ffffff' : category.color}
              />
              <Text
                style={[
                  styles.categoryText,
                  isSelected && styles.categoryTextSelected,
                  !isSelected && { color: isDark ? '#d1d5db' : '#374151' }
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        {/* Add Custom Category Button */}
        <TouchableOpacity
          onPress={() => setShowCustomModal(true)}
          style={[
            styles.addButton,
            { 
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              borderColor: isDark ? '#374151' : '#e5e7eb',
            }
          ]}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={16} color={isDark ? '#d1d5db' : '#6b7280'} />
          <Text style={[styles.addButtonText, { color: isDark ? '#d1d5db' : '#6b7280' }]}>
            Custom
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Custom Category Modal */}
      <Modal
        visible={showCustomModal}
        transparent
        animationType="fade"
        onRequestClose={handleCancelCustom}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1f2937' : 'white' }]}>
            <Text style={[styles.modalTitle, { color: isDark ? '#ffffff' : '#111827' }]}>
              New Category
            </Text>
            <TextInput
              value={customCategoryName}
              onChangeText={setCustomCategoryName}
              placeholder="Enter category name..."
              placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
              style={[
                styles.modalInput,
                { 
                  backgroundColor: isDark ? '#374151' : '#f3f4f6',
                  color: isDark ? '#ffffff' : '#111827',
                  borderColor: isDark ? '#4b5563' : '#e5e7eb',
                }
              ]}
              autoFocus
              onSubmitEditing={handleCustomCategorySubmit}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={handleCancelCustom}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCustomCategorySubmit}
                style={[styles.modalButton, styles.createButton]}
                disabled={!customCategoryName.trim()}
              >
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
  },
  categoryText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  categoryTextSelected: {
    color: '#ffffff',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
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
    borderRadius: 16,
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
    marginBottom: 16,
  },
  modalInput: {
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: 'transparent',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  createButton: {
    backgroundColor: '#3b82f6',
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CategorySelector;
