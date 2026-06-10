import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme';
import { NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_TYPOGRAPHY } from '../../../theme/neoTokens';

type StreakVariant = 'default' | 'gold' | 'fire' | 'minimal';

interface StreakBadgeProps {
  streak: number;
  variant?: StreakVariant;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  style?: ViewStyle;
}

const STREAK_SIZES = {
  sm: { container: 60, iconSize: 20, textSize: 18, labelSize: 8 },
  md: { container: 80, iconSize: 28, textSize: 28, labelSize: 10 },
  lg: { container: 100, iconSize: 36, textSize: 36, labelSize: 12 },
};

const VARIANT_COLORS: Record<StreakVariant, { bg: string; icon: string; text: string }> = {
  default: {
    bg: NEO_COLORS.accentGold,
    icon: NEO_COLORS.error,
    text: NEO_COLORS.textPrimary,
  },
  gold: {
    bg: NEO_COLORS.accentGold,
    icon: '#FF6B00',
    text: NEO_COLORS.textPrimary,
  },
  fire: {
    bg: NEO_COLORS.accentOrange,
    icon: NEO_COLORS.error,
    text: NEO_COLORS.textInverse,
  },
  minimal: {
    bg: 'transparent',
    icon: NEO_COLORS.primary,
    text: NEO_COLORS.textPrimary,
  },
};

const StreakBadge: React.FC<StreakBadgeProps> = ({
  streak,
  variant = 'default',
  size = 'md',
  showLabel = true,
  label = 'Day Streak',
  style,
}) => {
  const { isDark } = useTheme();
  const sizeConfig = STREAK_SIZES[size];
  const colors = VARIANT_COLORS[variant];

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      width: sizeConfig.container,
      height: sizeConfig.container,
      borderRadius: NEO_RADIUS.card,
      alignItems: 'center',
      justifyContent: 'center',
    };

    if (variant !== 'minimal') {
      base.backgroundColor = colors.bg;
      base.borderWidth = NEO_BORDERS.thick;
      base.borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
      base.shadowColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
      base.shadowOffset = NEO_SHADOWS.softLift.shadowOffset;
      base.shadowOpacity = NEO_SHADOWS.softLift.shadowOpacity;
      base.shadowRadius = NEO_SHADOWS.softLift.shadowRadius;
      base.elevation = NEO_SHADOWS.softLift.elevation;
    }

    return base;
  };

  return (
    <View style={[styles.wrapper, style]}>
      <View style={getContainerStyle()}>
        <Ionicons
          name="flame"
          size={sizeConfig.iconSize}
          color={colors.icon}
        />
        <Text style={[
          styles.count,
          { 
            fontSize: sizeConfig.textSize,
            color: colors.text,
          }
        ]}>
          {streak}
        </Text>
      </View>
      {showLabel && (
        <Text style={[
          styles.label,
          { 
            fontSize: sizeConfig.labelSize,
            color: isDark ? NEO_COLORS.textSecondary : NEO_COLORS.textSecondary,
          }
        ]}>
          {label}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  count: {
    fontFamily: NEO_TYPOGRAPHY.fontFamily.extraBold,
    fontWeight: '800',
    marginTop: 2,
  },
  label: {
    fontFamily: NEO_TYPOGRAPHY.fontFamily.bold,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.05,
    marginTop: 4,
  },
});

export default StreakBadge;

// Preset variants
export const StreakBadgeGold: React.FC<Omit<StreakBadgeProps, 'variant'>> = (props) => (
  <StreakBadge {...props} variant="gold" />
);

export const StreakBadgeFire: React.FC<Omit<StreakBadgeProps, 'variant'>> = (props) => (
  <StreakBadge {...props} variant="fire" />
);

export const StreakBadgeMinimal: React.FC<Omit<StreakBadgeProps, 'variant'>> = (props) => (
  <StreakBadge {...props} variant="minimal" />
);
