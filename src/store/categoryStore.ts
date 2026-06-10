import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomCategory, PredefinedCategory } from '../types';
import { validateCustomCategories } from '../utils/validation';
import { AnalyticsService } from '../services';

/**
 * Category Configuration Interface
 */
export interface CategoryConfig {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
}

/**
 * Predefined category configurations
 */
export const predefinedCategoryConfigs: Record<PredefinedCategory, CategoryConfig> = {
  personal: { label: 'Personal', icon: 'person', color: '#8b5cf6', bgColor: '#f3e8ff' },
  work: { label: 'Work', icon: 'briefcase', color: '#3b82f6', bgColor: '#dbeafe' },
  shopping: { label: 'Shopping', icon: 'cart', color: '#f59e0b', bgColor: '#fef3c7' },
  health: { label: 'Health', icon: 'heart', color: '#22c55e', bgColor: '#dcfce7' },
  other: { label: 'Other', icon: 'pricetag', color: '#6b7280', bgColor: '#f3f4f6' },
};

/**
 * Color palette for custom categories
 */
const customCategoryColors = [
  { color: '#ef4444', bgColor: '#fee2e2' },
  { color: '#f97316', bgColor: '#ffedd5' },
  { color: '#f59e0b', bgColor: '#fef3c7' },
  { color: '#84cc16', bgColor: '#ecfccb' },
  { color: '#22c55e', bgColor: '#dcfce7' },
  { color: '#10b981', bgColor: '#d1fae5' },
  { color: '#06b6d4', bgColor: '#cffafe' },
  { color: '#3b82f6', bgColor: '#dbeafe' },
  { color: '#6366f1', bgColor: '#e0e7ff' },
  { color: '#8b5cf6', bgColor: '#f3e8ff' },
  { color: '#a855f7', bgColor: '#fae8ff' },
  { color: '#d946ef', bgColor: '#fae8ff' },
  { color: '#ec4899', bgColor: '#fce7f3' },
  { color: '#f43f5e', bgColor: '#ffe4e6' },
];

/**
 * Available icons for custom categories
 */
const availableIcons = [
  'pricetag', 'book', 'star', 'flag', 'bookmark', 'heart', 'home',
  'car', 'airplane', 'bicycle', 'bus', 'train', 'game-controller',
  'musical-note', 'film', 'camera', 'image', 'gift', 'trophy',
  'flash', 'snow', 'sunny', 'moon', 'cloud', 'umbrella',
  'phone', 'mail', 'chatbubble', 'calendar', 'time', 'alarm',
  'wallet', 'cash', 'card', 'receipt', 'calculator',
  'desktop', 'laptop', 'phone-portrait', 'tablet-portrait',
  'construct', 'hammer', 'build', 'settings',
  'school', 'library', 'pencil', 'create', 'paper-plane',
  'restaurant', 'cafe', 'fast-food', 'pizza', 'ice-cream',
  'fitness', 'barbell', 'basketball', 'football', 'tennisball',
  'medical', 'medkit', 'bandage',
  'map', 'location', 'navigate', 'compass',
  'business', 'briefcase', 'people', 'person', 'person-add',
];

/**
 * Category State Interface
 */
interface CategoryState {
  customCategories: CustomCategory[];
  error: string | null;
  isHydrated: boolean;

  // Actions
  addCustomCategory: (name: string, icon?: string, color?: string, bgColor?: string) => CustomCategory | null;
  updateCustomCategory: (id: string, updates: Partial<CustomCategory>) => boolean;
  deleteCustomCategory: (id: string) => boolean;
  clearError: () => void;

  // Getters
  getCategoryConfig: (categoryName: string) => CategoryConfig;
  getCategoryByName: (name: string) => CustomCategory | undefined;
  getCategoryById: (id: string) => CustomCategory | undefined;
  hasCategory: (name: string) => boolean;
  isPredefinedCategory: (name: string) => boolean;
  getAllCategoryConfigs: () => Record<string, CategoryConfig>;
}

/**
 * Generate deterministic color for category
 */
const generateCategoryColor = (name: string): { color: string; bgColor: string } => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    const char = name.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const index = Math.abs(hash) % customCategoryColors.length;
  return customCategoryColors[index];
};

/**
 * Generate deterministic icon for category
 */
const generateCategoryIcon = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    const char = name.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const index = Math.abs(hash) % availableIcons.length;
  return availableIcons[index];
};

/**
 * Production-grade Category Store
 */
export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      // Initial state
      customCategories: [],
      error: null,
      isHydrated: false,

      /**
       * Add a new custom category
       */
      addCustomCategory: (name, icon, color, bgColor) => {
        try {
          const trimmedName = name?.trim();
          
          if (!trimmedName) {
            set({ error: 'Category name is required' });
            return null;
          }

          const normalizedName = trimmedName.toLowerCase();

          // Check if it's a predefined category
          if (predefinedCategoryConfigs[normalizedName as PredefinedCategory]) {
            set({ error: 'Cannot create a category with the same name as a predefined category' });
            return null;
          }

          // Check if custom category already exists
          const existing = get().customCategories.find(
            (cat) => cat.name.toLowerCase() === normalizedName
          );

          if (existing) {
            // Return existing category instead of error
            return existing;
          }

          const generatedColors = color && bgColor 
            ? { color, bgColor }
            : generateCategoryColor(normalizedName);
          const generatedIcon = icon?.trim() || generateCategoryIcon(normalizedName);

          const newCategory: CustomCategory = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: trimmedName.substring(0, 50), // Limit length
            icon: generatedIcon,
            color: generatedColors.color,
            bgColor: generatedColors.bgColor,
            createdAt: new Date().toISOString(),
          };

          set((state) => ({
            customCategories: [...state.customCategories, newCategory],
            error: null,
          }));

          // Track analytics
          AnalyticsService.trackEvent('category_created', {
            name: newCategory.name,
          });

          return newCategory;
        } catch {
          set({ error: 'Failed to create category' });
          return null;
        }
      },

      /**
       * Update an existing custom category
       */
      updateCustomCategory: (id, updates) => {
        try {
          const category = get().customCategories.find((cat) => cat.id === id);
          if (!category) {
            set({ error: 'Category not found' });
            return false;
          }

          // Validate name if provided
          if (updates.name !== undefined) {
            const trimmedName = updates.name.trim();
            if (!trimmedName) {
              set({ error: 'Category name cannot be empty' });
              return false;
            }

            const normalizedName = trimmedName.toLowerCase();
            
            // Check for duplicate names (excluding self)
            const duplicate = get().customCategories.find(
              (cat) => cat.id !== id && cat.name.toLowerCase() === normalizedName
            );
            
            if (duplicate) {
              set({ error: 'A category with this name already exists' });
              return false;
            }

            updates.name = trimmedName.substring(0, 50);
          }

          set((state) => ({
            customCategories: state.customCategories.map((cat) =>
              cat.id === id ? { ...cat, ...updates } : cat
            ),
            error: null,
          }));

          // Track analytics
          AnalyticsService.trackEvent('category_edited', {
            name: updates.name ?? category.name,
          });

          return true;
        } catch {
          set({ error: 'Failed to update category' });
          return false;
        }
      },

      /**
       * Delete a custom category
       */
      deleteCustomCategory: (id) => {
        try {
          const category = get().customCategories.find((cat) => cat.id === id);
          if (!category) {
            set({ error: 'Category not found' });
            return false;
          }

          set((state) => ({
            customCategories: state.customCategories.filter((cat) => cat.id !== id),
            error: null,
          }));

          return true;
        } catch {
          set({ error: 'Failed to delete category' });
          return false;
        }
      },

      /**
       * Clear error state
       */
      clearError: () => {
        set({ error: null });
      },

      /**
       * Get category configuration
       */
      getCategoryConfig: (categoryName) => {
        const normalizedName = categoryName?.toLowerCase().trim() || 'other';

        // Check predefined categories first
        if (predefinedCategoryConfigs[normalizedName as PredefinedCategory]) {
          return predefinedCategoryConfigs[normalizedName as PredefinedCategory];
        }

        // Check custom categories
        const customCategory = get().customCategories.find(
          (cat) => cat.name.toLowerCase() === normalizedName
        );

        if (customCategory) {
          return {
            label: customCategory.name,
            icon: customCategory.icon,
            color: customCategory.color,
            bgColor: customCategory.bgColor,
          };
        }

        // Generate deterministic config for unknown categories
        const colors = generateCategoryColor(normalizedName);
        const icon = generateCategoryIcon(normalizedName);

        return {
          label: categoryName.charAt(0).toUpperCase() + categoryName.slice(1),
          icon,
          color: colors.color,
          bgColor: colors.bgColor,
        };
      },

      /**
       * Get category by name
       */
      getCategoryByName: (name) => {
        const normalizedName = name?.toLowerCase().trim();
        if (!normalizedName) return undefined;
        
        return get().customCategories.find(
          (cat) => cat.name.toLowerCase() === normalizedName
        );
      },

      /**
       * Get category by ID
       */
      getCategoryById: (id) => {
        if (!id) return undefined;
        return get().customCategories.find((cat) => cat.id === id);
      },

      /**
       * Check if category exists
       */
      hasCategory: (name) => {
        const normalizedName = name?.toLowerCase().trim();
        if (!normalizedName) return false;
        
        return (
          !!predefinedCategoryConfigs[normalizedName as PredefinedCategory] ||
          get().customCategories.some((cat) => cat.name.toLowerCase() === normalizedName)
        );
      },

      /**
       * Check if category is predefined
       */
      isPredefinedCategory: (name) => {
        const normalizedName = name?.toLowerCase().trim();
        if (!normalizedName) return false;
        return !!predefinedCategoryConfigs[normalizedName as PredefinedCategory];
      },

      /**
       * Get all category configurations
       */
      getAllCategoryConfigs: () => {
        const configs: Record<string, CategoryConfig> = { ...predefinedCategoryConfigs };

        get().customCategories.forEach((cat) => {
          configs[cat.name.toLowerCase()] = {
            label: cat.name,
            icon: cat.icon,
            color: cat.color,
            bgColor: cat.bgColor,
          };
        });

        return configs;
      },
    }),
    {
      name: 'category-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        // Validate data after rehydration
        if (state) {
          state.customCategories = validateCustomCategories(state.customCategories);
          state.isHydrated = true;
          state.error = null;
        }
      },
    }
  )
);

export default useCategoryStore;
