import React, { useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface ProgressCardProps {
  completed: number;
  total: number;
  percentage: number;
  isDark?: boolean;
  onPress?: () => void;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  completed,
  total,
  percentage,
  onPress,
}) => {
  const prevPercentage = React.useRef<number>(0);

  const progressWidth = useSharedValue(0);

  useEffect(() => {
    prevPercentage.current = progressWidth.value;
    progressWidth.value = withTiming(percentage, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
  }, [percentage]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  const isAllCompleted = completed === total && total > 0;
  const CardWrapper = onPress ? TouchableOpacity : View;

  const progressText = useMemo(() => {
    if (isAllCompleted) return 'All tasks completed';
    if (completed === 0) return `${total} task${total > 1 ? 's' : ''} remaining`;
    return `${completed} of ${total} completed`;
  }, [completed, total, isAllCompleted]);

  return (
    <CardWrapper
      onPress={onPress}
      activeOpacity={onPress ? 0.85 : 1}
      style={styles.card}
    >
      <View style={styles.header}>
        <View style={styles.iconWrapper}>
          <Ionicons
            name={isAllCompleted ? 'checkmark-circle' : 'checkbox'}
            size={22}
            color={isAllCompleted ? '#10b981' : '#3b82f6'}
          />
        </View>
        <Text style={styles.title}>{progressText}</Text>
        {isAllCompleted && <Text style={styles.emoji}>🎉</Text>}
      </View>

      <View style={styles.progressBarBackground}>
        <Animated.View style={[styles.progressBarFill, animatedProgressStyle]} />
      </View>
    </CardWrapper>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  emoji: {
    fontSize: 18,
    marginLeft: 4,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
});
