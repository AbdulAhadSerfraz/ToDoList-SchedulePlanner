import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme';
import { NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_TYPOGRAPHY } from '../../../theme/neoTokens';

interface XPBadgeProps {
  xp: number;
  showDelta?: boolean;
  delta?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'compact' | 'highlight';
  style?: ViewStyle;
}

const XP_SIZES = {
  sm: { iconSize: 14, textSize: 12, deltaSize: 10 },
  md: { iconSize: 16, textSize: 14, deltaSize: 11 },
  lg: { iconSize: 20, textSize: 18, deltaSize: 12 },
};

const XPBadge: React.FC<XPBadgeProps> = ({
  xp,
  showDelta = false,
  delta,
  size = 'md',
  variant = 'default',
  style,
}) => {
  const { isDark } = useTheme();
  const sizeConfig = XP_SIZES[size];

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: NEO_RADIUS.button,
      paddingHorizontal: 12,
      paddingVertical: 6,
    };

    if (variant === 'highlight') {
      base.backgroundColor = NEO_COLORS.primary;
      base.borderWidth = NEO_BORDERS.base;
      base.borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
      base.shadowColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
      base.shadowOffset = NEO_SHADOWS.soft.shadowOffset;
      base.shadowOpacity = NEO_SHADOWS.soft.shadowOpacity;
      base.shadowRadius = NEO_SHADOWS.soft.shadowRadius;
      base.elevation = NEO_SHADOWS.soft.elevation;
    } else if (variant === 'default') {
      base.backgroundColor = isDark ? NEO_COLORS.surfaceVariantDark : `${NEO_COLORS.primary}15`;
      base.borderWidth = NEO_BORDERS.base;
      base.borderColor = NEO_COLORS.primary;
    } else {
      base.backgroundColor = 'transparent';
    }

    return base;
  };

  const textColor = variant === 'highlight' ? NEO_COLORS.textInverse : NEO_COLORS.primary;

  const formatXP = (value: number): string => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  return (
    <View style={[getContainerStyle(), style]}>
      <Ionicons
        name="star"
        size={sizeConfig.iconSize}
        color={textColor}
        style={styles.icon}
      />
      <Text style={[
        styles.xpText,
        { 
          fontSize: sizeConfig.textSize,
          color: textColor,
        }
      ]}>
        {formatXP(xp)} XP
      </Text>
      {showDelta && delta !== undefined && delta !== 0 && (
        <View style={[
          styles.deltaContainer,
          { 
            backgroundColor: delta > 0 ? `${NEO_COLORS.success}20` : `${NEO_COLORS.error}20`,
            marginLeft: 8,
          }
        ]}>
          <Text style={[
            styles.deltaText,
            { 
              fontSize: sizeConfig.deltaSize,
              color: delta > 0 ? NEO_COLORS.success : NEO_COLORS.error,
            }
          ]}>
            {delta > 0 ? '+' : ''}{delta}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  icon: {
    marginRight: 4,
  },
  xpText: {
    fontFamily: NEO_TYPOGRAPHY.fontFamily.bold,
    fontWeight: '700',
  },
  deltaContainer: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: NEO_RADIUS.xs,
  },
  deltaText: {
    fontFamily: NEO_TYPOGRAPHY.fontFamily.bold,
    fontWeight: '700',
  },
});

export default XPBadge;

// Preset variants
export const XPBadgeCompact: React.FC<Omit<XPBadgeProps, 'variant'>> = (props) => (
  <XPBadge {...props} variant="compact" />
);

export const XPBadgeHighlight: React.FC<Omit<XPBadgeProps, 'variant'>> = (props) => (
  <XPBadge {...props} variant="highlight" />
);
