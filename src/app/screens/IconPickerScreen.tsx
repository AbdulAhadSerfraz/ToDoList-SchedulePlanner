import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';

import { RootStackParamList } from '../../types';
import { useCategoryStore, predefinedCategoryConfigs } from '../../store/categoryStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTheme } from '../../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'IconPicker'>;

const { width } = Dimensions.get('window');
const ICON_SIZE = (width - 64) / 5;

const iconLibrary = {
  essentials: [
    'star', 'heart', 'bookmark', 'flag', 'pin', 'pricetag', 'checkbox', 'square', 
    'circle', 'ellipse', 'triangle', 'diamond', 'shield', 'ribbon', 'trophy',
  ],
  shopping: [
    'cart', 'bag', 'basket', 'gift', 'pricetag', 'receipt', 'card', 'wallet',
  ],
  food: [
    'restaurant', 'cafe', 'fast-food', 'pizza', 'ice-cream', 'beer', 'wine', 
    'nutrition', 'cafe-outline', 'restaurant-outline',
  ],
  transport: [
    'car', 'airplane', 'bicycle', 'bus', 'train', 'boat', 'walk', 'navigate',
    'compass', 'map', 'location', 'pin', 'flag',
  ],
  home: [
    'home', 'bed', 'tv', 'desktop', 'laptop', 'phone-portrait', 'tablet-portrait',
    'wifi', 'flashlight', 'bulb', 'thermometer', 'water', 'snow', 'sunny',
  ],
  work: [
    'briefcase', 'business', 'people', 'person', 'person-add', 'mail', 'chatbubble',
    'call', 'mic', 'videocam', 'calendar', 'time', 'alarm', 'timer', 'stopwatch',
  ],
  health: [
    'fitness', 'heart', 'medical', 'medkit', 'bandage', 'eyedrop', 'pulse',
    'barbell', 'bicycle', 'walk', 'nutrition', 'water', 'sunny', 'moon',
  ],
  education: [
    'school', 'library', 'book', 'bookmark', 'create', 'pencil', 'clipboard',
    'paper-plane', 'document', 'copy', 'print', 'calculator', 'easel', 'color-palette',
  ],
  finance: [
    'cash', 'card', 'wallet', 'receipt', 'calculator', 'trending-up', 'trending-down',
    'pie-chart', 'bar-chart', 'stats-chart', 'analytics',
  ],
  entertainment: [
    'game-controller', 'musical-note', 'film', 'camera', 'image', 'videocam',
    'logo-youtube', 'logo-instagram', 'logo-twitter', 'logo-facebook', 'headset',
  ],
  misc: [
    'build', 'construct', 'hammer', 'settings', 'options', 'list', 'grid', 'apps',
    'link', 'unlink', 'code', 'terminal', 'planet', 'rocket', 'flash', 'snow',
    'cloud', 'rainy', 'thunderstorm', 'moon', 'sunny', 'umbrella',
  ],
};

const sectionTitles: Record<string, string> = {
  essentials: 'Essentials',
  shopping: 'Shopping',
  food: 'Food & Drinks',
  transport: 'Transport',
  home: 'Home & Living',
  work: 'Work & Communication',
  health: 'Health & Fitness',
  education: 'Education & Learning',
  finance: 'Finance & Money',
  entertainment: 'Entertainment',
  misc: 'Miscellaneous',
};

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

const IconPickerScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { hapticFeedback } = useSettingsStore();
  const { addCustomCategory } = useCategoryStore();

  const { categoryName, onSelect } = route.params;

  const [selectedIcon, setSelectedIcon] = useState<string>('pricetag');
  const [selectedColor, setSelectedColor] = useState(categoryColors[14]);
  const [searchQuery, setSearchQuery] = useState('');
  const [customName, setCustomName] = useState(categoryName || '');

  const filteredIcons = useMemo(() => {
    if (!searchQuery.trim()) return iconLibrary;
    
    const query = searchQuery.toLowerCase();
    const filtered: Record<string, string[]> = {};
    
    Object.entries(iconLibrary).forEach(([section, icons]) => {
      const matching = icons.filter(icon => icon.toLowerCase().includes(query));
      if (matching.length > 0) {
        filtered[section] = matching;
      }
    });
    
    return filtered;
  }, [searchQuery]);

  const hasSelectionChanged = selectedIcon !== 'pricetag' || selectedColor !== categoryColors[14];

  const handleIconSelect = (icon: string) => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedIcon(icon);
  };

  const handleColorSelect = (colorObj: typeof categoryColors[0]) => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedColor(colorObj);
  };

  const handleSave = () => {
    if (!customName.trim()) {
      return;
    }

    if (hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const newCategory = addCustomCategory(
      customName.trim(),
      selectedIcon,
      selectedColor.color,
      selectedColor.bgColor
    );

    if (newCategory && onSelect) {
      onSelect(newCategory.name.toLowerCase());
    }

    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { 
        backgroundColor: theme.colors.surface,
        borderBottomColor: theme.colors.border 
      }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Choose Icon & Color
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Preview Section */}
        <Animated.View entering={FadeIn} style={styles.previewSection}>
          <View style={[styles.previewCard, { 
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow 
          }]}>
            <View style={[styles.previewCircle, { backgroundColor: selectedColor.bgColor }]}>
              <Ionicons name={selectedIcon as any} size={40} color={selectedColor.color} />
            </View>
            <View style={styles.previewInfo}>
              <TextInput
                value={customName}
                onChangeText={setCustomName}
                placeholder="Category name"
                placeholderTextColor={theme.colors.textTertiary}
                style={[styles.nameInput, { color: theme.colors.text }]}
                autoFocus={!categoryName}
              />
              <Text style={[styles.previewSubtitle, { color: theme.colors.textSecondary }]}>
                {selectedColor.name} • {selectedIcon}
              </Text>
            </View>
            {hasSelectionChanged && (
              <Animated.View entering={FadeIn}>
                <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} />
              </Animated.View>
            )}
          </View>
        </Animated.View>

        {/* Color Picker */}
        <Animated.View entering={FadeInUp.delay(100)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Color</Text>
          <View style={styles.colorGrid}>
            {categoryColors.map((colorObj) => (
              <TouchableOpacity
                key={colorObj.color}
                onPress={() => handleColorSelect(colorObj)}
                style={[
                  styles.colorCircle,
                  { backgroundColor: colorObj.bgColor },
                  selectedColor.color === colorObj.color && [styles.colorCircleSelected, { borderColor: colorObj.color }]
                ]}
                activeOpacity={0.8}
              >
                <View style={[styles.colorDot, { backgroundColor: colorObj.color }]} />
                {selectedColor.color === colorObj.color && (
                  <View style={styles.checkmarkContainer}>
                    <Ionicons name="checkmark" size={16} color={theme.colors.textInverse} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Search Bar */}
        <Animated.View entering={FadeInUp.delay(150)} style={styles.searchContainer}>
          <View style={[styles.searchBar, { 
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border 
          }]}>
            <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search icons..."
              placeholderTextColor={theme.colors.textTertiary}
              style={[styles.searchInput, { color: theme.colors.text }]}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={theme.colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Icons Grid */}
        <Animated.View entering={FadeInUp.delay(200)} style={styles.iconsSection}>
          {Object.entries(filteredIcons).length === 0 ? (
            <View style={styles.noResults}>
              <Ionicons name="search-outline" size={48} color={theme.colors.textTertiary} />
              <Text style={[styles.noResultsText, { color: theme.colors.textSecondary }]}>
                No icons found
              </Text>
            </View>
          ) : (
            Object.entries(filteredIcons).map(([section, icons], sectionIndex) => (
              <View key={section} style={styles.sectionContainer}>
                <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                  {sectionTitles[section]}
                </Text>
                <View style={styles.iconsGrid}>
                  {icons.map((icon, iconIndex) => (
                    <TouchableOpacity
                      key={`${section}-${icon}`}
                      onPress={() => handleIconSelect(icon)}
                      style={[
                        styles.iconButton,
                        { backgroundColor: theme.colors.surface },
                        selectedIcon === icon && { 
                          backgroundColor: selectedColor.color,
                          borderColor: selectedColor.color 
                        }
                      ]}
                      activeOpacity={0.7}
                    >
                      <Ionicons 
                        name={icon as any} 
                        size={24} 
                        color={selectedIcon === icon ? theme.colors.textInverse : theme.colors.textSecondary} 
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))
          )}
        </Animated.View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Save Button */}
      <View style={[styles.saveButtonContainer, { bottom: 20 + insets.bottom }]}>
        <TouchableOpacity
          onPress={handleSave}
          disabled={!customName.trim()}
          style={[
            styles.saveButton,
            { backgroundColor: customName.trim() ? theme.colors.primary : theme.colors.border }
          ]}
          activeOpacity={0.85}
        >
          <Text style={[styles.saveButtonText, { color: theme.colors.textInverse }]}>
            Create Category
          </Text>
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
  scrollView: {
    flex: 1,
  },
  previewSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  previewCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewInfo: {
    flex: 1,
    marginLeft: 16,
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 4,
  },
  previewSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 12,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorCircleSelected: {
    borderWidth: 3,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  iconsSection: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  noResults: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noResultsText: {
    fontSize: 16,
    marginTop: 12,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  iconsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconButton: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  bottomSpacing: {
    height: 100,
  },
  saveButtonContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
});

export default IconPickerScreen;
