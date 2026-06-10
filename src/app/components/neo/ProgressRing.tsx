import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../../theme';
import { NEO_COLORS, NEO_TYPOGRAPHY, getProgressColor } from '../../../theme/neoTokens';

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  showPercentage?: boolean;
  label?: string;
  sublabel?: string;
  color?: string;
  backgroundColor?: string;
}

const ProgressRing: React.FC<ProgressRingProps> = ({
  percentage,
  size = 120,
  strokeWidth = 10,
  showPercentage = true,
  label,
  sublabel,
  color,
  backgroundColor,
}) => {
  const { isDark } = useTheme();

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const progressColor = color || getProgressColor(percentage);
  const bgColor = backgroundColor || (isDark ? 'rgba(255,255,255,0.2)' : `${progressColor}30`);

  return (
    <View style={styles.container}>
      <View style={[styles.ringContainer, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          {/* Background Circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={bgColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress Circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            transform={`rotate(-90, ${size / 2}, ${size / 2})`}
          />
        </Svg>
        {showPercentage && (
          <View style={styles.textContainer}>
            <Text style={[styles.percentage, { color: progressColor }]}>
              {Math.round(percentage)}%
            </Text>
          </View>
        )}
      </View>
      {label && (
        <Text style={[styles.label, { color: isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary }]}>
          {label}
        </Text>
      )}
      {sublabel && (
        <Text style={[styles.sublabel, { color: NEO_COLORS.textSecondary }]}>
          {sublabel}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  ringContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentage: {
    fontSize: 24,
    fontFamily: NEO_TYPOGRAPHY.fontFamily.bold,
    fontWeight: '800',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  sublabel: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default ProgressRing;

// Preset sizes
export const ProgressRingSm: React.FC<Omit<ProgressRingProps, 'size' | 'strokeWidth'>> = (props) => (
  <ProgressRing {...props} size={80} strokeWidth={8} />
);

export const ProgressRingMd: React.FC<Omit<ProgressRingProps, 'size' | 'strokeWidth'>> = (props) => (
  <ProgressRing {...props} size={120} strokeWidth={10} />
);

export const ProgressRingLg: React.FC<Omit<ProgressRingProps, 'size' | 'strokeWidth'>> = (props) => (
  <ProgressRing {...props} size={160} strokeWidth={12} />
);

export const ProgressRingHero: React.FC<Omit<ProgressRingProps, 'size' | 'strokeWidth'>> = (props) => (
  <ProgressRing {...props} size={200} strokeWidth={14} />
);
