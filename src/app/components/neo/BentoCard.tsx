import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../theme';
import { NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_ANIMATIONS } from '../../../theme/neoTokens';

type BentoVariant = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'custom';
type BentoSize = 'sm' | 'md' | 'lg' | 'xl';

interface BentoCardProps {
  children: React.ReactNode;
  variant?: BentoVariant;
  size?: BentoSize;
  customColor?: string;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  noShadow?: boolean;
  noBorder?: boolean;
  glow?: boolean;
  testID?: string;
}

const VARIANT_COLORS: Record<BentoVariant, { bg: string }> = {
  default: { bg: NEO_COLORS.surfaceLight },
  primary: { bg: NEO_COLORS.primary },
  secondary: { bg: NEO_COLORS.surfaceVariantLight },
  success: { bg: NEO_COLORS.successLight },
  warning: { bg: NEO_COLORS.warningLight },
  error: { bg: NEO_COLORS.errorLight },
  custom: { bg: NEO_COLORS.surfaceLight },
};

const SIZE_STYLES: Record<BentoSize, { padding: number; borderRadius: number }> = {
  sm: { padding: 12, borderRadius: NEO_RADIUS.md },
  md: { padding: 20, borderRadius: NEO_RADIUS.card },
  lg: { padding: 24, borderRadius: NEO_RADIUS.cardLarge },
  xl: { padding: 32, borderRadius: NEO_RADIUS.xl },
};

const BentoCard: React.FC<BentoCardProps> = ({
  children,
  variant = 'default',
  size = 'md',
  customColor,
  onPress,
  disabled = false,
  style,
  noShadow = false,
  noBorder = false,
  glow = false,
  testID,
}) => {
  const { isDark } = useTheme();
  const [pressed, setPressed] = useState(false);

  const backgroundColor = customColor || VARIANT_COLORS[variant].bg;
  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
  const sizeStyle = SIZE_STYLES[size];
  const isPrimary = variant === 'primary' || customColor === NEO_COLORS.primary;

  const getShadow = () => {
    if (noShadow) return NEO_SHADOWS.none;
    if (glow) return NEO_SHADOWS.glowPrimary;
    if (pressed) return NEO_SHADOWS.soft;
    return NEO_SHADOWS.softLift;
  };

  const baseStyle: ViewStyle = {
    backgroundColor,
    padding: sizeStyle.padding,
    borderRadius: sizeStyle.borderRadius,
  };

  if (!noBorder && !isPrimary) {
    baseStyle.borderWidth = NEO_BORDERS.base;
    baseStyle.borderColor = borderColor;
  }

  const shadow = getShadow();
  if (!noShadow) {
    baseStyle.shadowColor = shadow.shadowColor;
    baseStyle.shadowOffset = shadow.shadowOffset;
    baseStyle.shadowOpacity = shadow.shadowOpacity;
    baseStyle.shadowRadius = shadow.shadowRadius;
    baseStyle.elevation = shadow.elevation;
  }

  if (pressed && onPress && !disabled) {
    baseStyle.transform = [{ scale: NEO_ANIMATIONS.pressScale }];
  }

  const handlePress = () => {
    if (!disabled && onPress) {
      onPress();
    }
  };

  const handlePressIn = () => {
    if (onPress && !disabled) {
      setPressed(true);
    }
  };

  const handlePressOut = () => {
    setPressed(false);
  };

  if (onPress) {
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
        <View style={baseStyle}>{children}</View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[baseStyle, style]} testID={testID}>
      {children}
    </View>
  );
};

export default BentoCard;

// Preset components
export const BentoCardPrimary: React.FC<Omit<BentoCardProps, 'variant'>> = (props) => (
  <BentoCard {...props} variant="primary" />
);

export const BentoCardSuccess: React.FC<Omit<BentoCardProps, 'variant'>> = (props) => (
  <BentoCard {...props} variant="success" />
);

export const BentoCardWarning: React.FC<Omit<BentoCardProps, 'variant'>> = (props) => (
  <BentoCard {...props} variant="warning" />
);

export const BentoCardError: React.FC<Omit<BentoCardProps, 'variant'>> = (props) => (
  <BentoCard {...props} variant="error" />
);
