import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme';
import { NEO_COLORS, NEO_SHADOWS, NEO_RADIUS, NEO_BORDERS, NEO_TYPOGRAPHY, NEO_GAMIFICATION } from '../../../theme/neoTokens';

interface RankBadgeProps {
  rank: string;
  level?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'filled';
  showIcon?: boolean;
  style?: ViewStyle;
}

const RANK_SIZES = {
  sm: { iconSize: 16, textSize: 12, levelSize: 10, paddingVertical: 4, paddingHorizontal: 10 },
  md: { iconSize: 20, textSize: 14, levelSize: 12, paddingVertical: 6, paddingHorizontal: 14 },
  lg: { iconSize: 24, textSize: 18, levelSize: 14, paddingVertical: 8, paddingHorizontal: 18 },
};

const RANK_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  bronze: 'medal-outline',
  silver: 'medal',
  gold: 'trophy',
  platinum: 'diamond-outline',
  diamond: 'diamond',
  master: 'star',
  grandmaster: 'star-half',
  legend: 'flame',
};

const getRankColor = (rank: string): string => {
  const rankLower = rank.toLowerCase();
  return NEO_GAMIFICATION.badgeColors[rankLower as keyof typeof NEO_GAMIFICATION.badgeColors] || NEO_GAMIFICATION.badgeColors.bronze;
};

const RankBadge: React.FC<RankBadgeProps> = ({
  rank,
  level,
  size = 'md',
  variant = 'default',
  showIcon = true,
  style,
}) => {
  const { isDark } = useTheme();
  const sizeConfig = RANK_SIZES[size];
  const rankColor = getRankColor(rank);
  const iconName = RANK_ICONS[rank.toLowerCase()] || 'medal';

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: NEO_RADIUS.button,
      paddingVertical: sizeConfig.paddingVertical,
      paddingHorizontal: sizeConfig.paddingHorizontal,
    };

    if (variant === 'filled') {
      base.backgroundColor = rankColor;
      base.borderWidth = NEO_BORDERS.thick;
      base.borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
      base.shadowColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
      base.shadowOffset = NEO_SHADOWS.soft.shadowOffset;
      base.shadowOpacity = NEO_SHADOWS.soft.shadowOpacity;
      base.shadowRadius = NEO_SHADOWS.soft.shadowRadius;
      base.elevation = NEO_SHADOWS.soft.elevation;
    } else if (variant === 'outline') {
      base.backgroundColor = 'transparent';
      base.borderWidth = NEO_BORDERS.base;
      base.borderColor = rankColor;
    } else {
      base.backgroundColor = isDark ? `${rankColor}20` : `${rankColor}15`;
      base.borderWidth = NEO_BORDERS.base;
      base.borderColor = rankColor;
    }

    return base;
  };

  const textColor = variant === 'filled' ? NEO_COLORS.textInverse : rankColor;

  return (
    <View style={[getContainerStyle(), style]}>
      {showIcon && (
        <Ionicons
          name={iconName}
          size={sizeConfig.iconSize}
          color={textColor}
          style={styles.icon}
        />
      )}
      <Text style={[
        styles.rankText,
        { 
          fontSize: sizeConfig.textSize,
          color: textColor,
        }
      ]}>
        {rank}
      </Text>
      {level !== undefined && (
        <Text style={[
          styles.levelText,
          { 
            fontSize: sizeConfig.levelSize,
            color: textColor,
          }
        ]}>
          {' '}Lv.{level}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  icon: {
    marginRight: 6,
  },
  rankText: {
    fontFamily: NEO_TYPOGRAPHY.fontFamily.bold,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.03,
  },
  levelText: {
    fontFamily: NEO_TYPOGRAPHY.fontFamily.semiBold,
    fontWeight: '600',
    opacity: 0.8,
  },
});

export default RankBadge;

// Preset variants
export const RankBadgeOutline: React.FC<Omit<RankBadgeProps, 'variant'>> = (props) => (
  <RankBadge {...props} variant="outline" />
);

export const RankBadgeFilled: React.FC<Omit<RankBadgeProps, 'variant'>> = (props) => (
  <RankBadge {...props} variant="filled" />
);
