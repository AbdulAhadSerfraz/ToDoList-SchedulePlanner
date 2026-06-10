import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { RepeatType } from '../../types';
import { getRepeatLabel } from '../../utils/recurrence';

interface RepeatOption {
  value: RepeatType;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const REPEAT_OPTIONS: RepeatOption[] = [
  { 
    value: 'none', 
    label: 'Does not repeat', 
    description: 'One-time task',
    icon: 'close-circle-outline',
    color: '#6b7280'
  },
  { 
    value: 'daily', 
    label: 'Daily', 
    description: 'Repeats every day',
    icon: 'sunny-outline',
    color: '#f59e0b'
  },
  { 
    value: 'weekly', 
    label: 'Weekly', 
    description: 'Repeats every week',
    icon: 'calendar-outline',
    color: '#3b82f6'
  },
  { 
    value: 'monthly', 
    label: 'Monthly', 
    description: 'Repeats every month',
    icon: 'calendar-number-outline',
    color: '#8b5cf6'
  },
];

interface RepeatSelectorProps {
  value: RepeatType;
  onChange: (repeat: RepeatType) => void;
  disabled?: boolean;
}

const RepeatSelector: React.FC<RepeatSelectorProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const handleSelect = (repeat: RepeatType) => {
    if (repeat !== value) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onChange(repeat);
    }
    setIsVisible(false);
  };

  const openModal = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsVisible(true);
  };

  const closeModal = () => {
    setIsVisible(false);
  };

  const getSelectedOption = () => REPEAT_OPTIONS.find(opt => opt.value === value);

  return (
    <>
      {/* Selector Row */}
      <TouchableOpacity
        onPress={openModal}
        style={[styles.container, disabled && styles.containerDisabled]}
        activeOpacity={disabled ? 1 : 0.7}
        disabled={disabled}
      >
        <View style={styles.leftContent}>
          <View style={[styles.iconContainer, { backgroundColor: getSelectedOption()?.color + '15' || '#f3f4f6' }]}>
            <Ionicons 
              name={getSelectedOption()?.icon || 'repeat'} 
              size={20} 
              color={getSelectedOption()?.color || '#6b7280'} 
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.label, disabled && styles.labelDisabled]}>
              Repeat
            </Text>
            <Text style={[styles.value, disabled && styles.valueDisabled]}>
              {getRepeatLabel(value)}
            </Text>
          </View>
        </View>
        <Ionicons 
          name="chevron-forward" 
          size={20} 
          color={disabled ? '#d1d5db' : '#9ca3af'} 
        />
      </TouchableOpacity>

      {/* Modal */}
      <Modal
        visible={isVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
        statusBarTranslucent
      >
        <Pressable style={styles.overlay} onPress={closeModal}>
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={styles.centeredContainer}
          >
            <Pressable onPress={(e) => e.stopPropagation()}>
              <Animated.View 
                entering={FadeIn.duration(200)}
                style={styles.modalContent}
              >
                {/* Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Repeat Task</Text>
                  <TouchableOpacity 
                    onPress={closeModal} 
                    style={styles.closeButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close" size={28} color="#9ca3af" />
                  </TouchableOpacity>
                </View>

                {/* Options */}
                <View style={styles.optionsContainer}>
                  {REPEAT_OPTIONS.map((item, index) => {
                    const isSelected = value === item.value;
                    return (
                      <TouchableOpacity
                        key={item.value}
                        onPress={() => handleSelect(item.value)}
                        style={[
                          styles.option,
                          index !== REPEAT_OPTIONS.length - 1 && styles.optionBorder,
                          isSelected && styles.optionSelected,
                        ]}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.optionIconContainer, { backgroundColor: item.color + '15' }]}>
                          <Ionicons name={item.icon} size={26} color={item.color} />
                        </View>
                        <View style={styles.optionTextContainer}>
                          <Text style={[
                            styles.optionLabel,
                            isSelected && styles.optionLabelSelected,
                          ]}>
                            {item.label}
                          </Text>
                          <Text style={styles.optionDescription}>
                            {item.description}
                          </Text>
                        </View>
                        {isSelected && (
                          <View style={styles.checkmarkContainer}>
                            <Ionicons name="checkmark-circle" size={28} color="#3b82f6" />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </Animated.View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  containerDisabled: {
    backgroundColor: '#f9fafb',
    borderColor: '#e5e7eb',
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  labelDisabled: {
    color: '#9ca3af',
  },
  value: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '400',
  },
  valueDisabled: {
    color: '#9ca3af',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredContainer: {
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    overflow: 'hidden',
    width: '92%',
    maxWidth: 420,
    minWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  closeButton: {
    padding: 6,
  },
  optionsContainer: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
    marginHorizontal: 8,
    borderRadius: 16,
  },
  optionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    marginHorizontal: 16,
  },
  optionSelected: {
    backgroundColor: '#eff6ff',
  },
  optionIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  optionLabelSelected: {
    color: '#1f2937',
  },
  optionDescription: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '400',
  },
  checkmarkContainer: {
    marginLeft: 12,
  },
});

export default RepeatSelector;
