import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../../theme';
import { NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_TYPOGRAPHY, NEO_ANIMATIONS } from '../../../theme/neoTokens';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface NeoButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
  testID?: string;
}

const BUTTON_SIZES: Record<ButtonSize, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 36, paddingHorizontal: 16, fontSize: 12 },
  md: { height: 44, paddingHorizontal: 20, fontSize: 14 },
  lg: { height: 52, paddingHorizontal: 24, fontSize: 16 },
};

const NeoButton: React.FC<NeoButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  textStyle,
  haptic = true,
  testID,
}) => {
  const { isDark } = useTheme();
  const [pressed, setPressed] = useState(false);
  const sizeConfig = BUTTON_SIZES[size];

  const getButtonStyle = (): ViewStyle => {
    const base: ViewStyle = {
      height: sizeConfig.height,
      paddingHorizontal: sizeConfig.paddingHorizontal,
      borderRadius: NEO_RADIUS.button,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: disabled ? 0.5 : 1,
    };

    // Background colors
    switch (variant) {
      case 'primary':
        base.backgroundColor = NEO_COLORS.primary;
        break;
      case 'secondary':
        base.backgroundColor = isDark ? NEO_COLORS.surfaceDark : NEO_COLORS.surfaceLight;
        base.borderWidth = NEO_BORDERS.base;
        base.borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
        break;
      case 'outline':
        base.backgroundColor = 'transparent';
        base.borderWidth = NEO_BORDERS.base;
        base.borderColor = NEO_COLORS.primary;
        break;
      case 'ghost':
        base.backgroundColor = 'transparent';
        break;
    }

    // Shadow for primary variant
    if (variant === 'primary') {
      const shadow = pressed ? NEO_SHADOWS.soft : NEO_SHADOWS.softLift;
      base.shadowColor = shadow.shadowColor;
      base.shadowOffset = shadow.shadowOffset;
      base.shadowOpacity = shadow.shadowOpacity;
      base.shadowRadius = shadow.shadowRadius;
      base.elevation = shadow.elevation;
    }

    if (fullWidth) {
      base.width = '100%';
    }

    // Press scale
    if (pressed && !disabled) {
      base.transform = [{ scale: NEO_ANIMATIONS.pressScale }];
    }

    return base;
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontSize: sizeConfig.fontSize,
      fontFamily: NEO_TYPOGRAPHY.fontFamily.bold,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.05,
    };

    switch (variant) {
      case 'primary':
        base.color = NEO_COLORS.textInverse;
        break;
      case 'secondary':
        base.color = isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary;
        break;
      case 'outline':
      case 'ghost':
        base.color = NEO_COLORS.primary;
        break;
    }

    return base;
  };

  const handlePress = () => {
    if (!disabled && !loading) {
      if (haptic) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      onPress();
    }
  };

  const handlePressIn = () => {
    if (!disabled) {
      setPressed(true);
      if (haptic) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
  };

  const handlePressOut = () => {
    setPressed(false);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.95}
      disabled={disabled || loading}
      style={[getButtonStyle(), style]}
      testID={testID}
    >
      {leftIcon && <>{leftIcon}</>}
      <Text style={[getTextStyle(), leftIcon ? { marginLeft: 8 } : {}, rightIcon ? { marginRight: 8 } : {}, textStyle]}>
        {loading ? 'LOADING...' : title}
      </Text>
      {rightIcon && <>{rightIcon}</>}
    </TouchableOpacity>
  );
};

export default NeoButton;

export const NeoButtonPrimary: React.FC<Omit<NeoButtonProps, 'variant'>> = (props) => (
  <NeoButton {...props} variant="primary" />
);

export const NeoButtonSecondary: React.FC<Omit<NeoButtonProps, 'variant'>> = (props) => (
  <NeoButton {...props} variant="secondary" />
);

export const NeoButtonOutline: React.FC<Omit<NeoButtonProps, 'variant'>> = (props) => (
  <NeoButton {...props} variant="outline" />
);
