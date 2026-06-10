import React, { useState } from 'react';
import { TouchableOpacity, View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../../theme';
import { NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_ANIMATIONS } from '../../../theme/neoTokens';

type CheckboxSize = 'sm' | 'md' | 'lg';

interface NeoCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  size?: CheckboxSize;
  disabled?: boolean;
  label?: string;
  sublabel?: string;
  style?: ViewStyle;
  haptic?: boolean;
  testID?: string;
}

const CHECKBOX_SIZES: Record<CheckboxSize, { size: number; iconSize: number }> = {
  sm: { size: 32, iconSize: 16 },
  md: { size: 40, iconSize: 20 },
  lg: { size: 48, iconSize: 24 },
};

const NeoCheckbox: React.FC<NeoCheckboxProps> = ({
  checked,
  onToggle,
  size = 'md',
  disabled = false,
  label,
  sublabel,
  style,
  haptic = true,
  testID,
}) => {
  const { isDark } = useTheme();
  const [pressed, setPressed] = useState(false);
  const sizeConfig = CHECKBOX_SIZES[size];

  const getCheckboxStyle = (): ViewStyle => {
    const base: ViewStyle = {
      width: sizeConfig.size,
      height: sizeConfig.size,
      borderRadius: NEO_RADIUS.checkbox,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: NEO_BORDERS.base,
      borderColor: isDark ? NEO_COLORS.textInverse : NEO_COLORS.border,
      opacity: disabled ? 0.5 : 1,
      backgroundColor: isDark ? NEO_COLORS.surfaceVariantDark : NEO_COLORS.surfaceLight,
    };

    if (checked) {
      base.backgroundColor = NEO_COLORS.primary;
      base.borderColor = NEO_COLORS.primary;
      base.shadowColor = NEO_COLORS.primary;
      base.shadowOffset = NEO_SHADOWS.glowPrimary.shadowOffset;
      base.shadowOpacity = NEO_SHADOWS.glowPrimary.shadowOpacity;
      base.shadowRadius = NEO_SHADOWS.glowPrimary.shadowRadius;
      base.elevation = NEO_SHADOWS.glowPrimary.elevation;
    }

    if (pressed && !disabled) {
      base.transform = [{ scale: NEO_ANIMATIONS.pressScale }];
    }

    return base;
  };

  const handlePress = () => {
    if (!disabled) {
      if (haptic) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      onToggle();
    }
  };

  const handlePressIn = () => {
    if (!disabled) {
      setPressed(true);
    }
  };

  const handlePressOut = () => {
    setPressed(false);
  };

  const checkboxElement = (
    <View style={getCheckboxStyle()}>
      {checked && (
        <Ionicons
          name="checkmark"
          size={sizeConfig.iconSize}
          color={NEO_COLORS.textInverse}
        />
      )}
    </View>
  );

  if (!label && !sublabel) {
    return (
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.95}
        disabled={disabled}
        style={style}
        testID={testID}
      >
        {checkboxElement}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.95}
      disabled={disabled}
      style={[styles.container, style]}
      testID={testID}
    >
      {checkboxElement}
      <View style={styles.labelContainer}>
        {label && (
          <Text
            style={[
              styles.label,
              { color: isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary },
              checked && styles.labelChecked,
            ]}
          >
            {label}
          </Text>
        )}
        {sublabel && (
          <Text style={[styles.sublabel, { color: NEO_COLORS.textSecondary }]}>
            {sublabel}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelContainer: {
    marginLeft: 12,
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  labelChecked: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  sublabel: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default NeoCheckbox;
