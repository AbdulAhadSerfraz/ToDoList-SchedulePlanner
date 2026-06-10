import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { RootStackParamList, ThemeMode } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { useTaskStore } from '../../store/taskStore';
import { NotificationService } from '../../services/notificationService';
import { useTheme } from '../../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface SettingItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  value?: boolean;
  onToggle?: () => void;
  onPress?: () => void;
  showArrow?: boolean;
  iconColor?: string;
  iconBgColor?: string;
  theme: any;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  title,
  subtitle,
  value,
  onToggle,
  onPress,
  showArrow = false,
  iconColor = '#3b82f6',
  iconBgColor = '#eff6ff',
  theme,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress && !onToggle}
      style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {onToggle && (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
          thumbColor={value ? '#ffffff' : '#f3f4f6'}
        />
      )}
      {showArrow && (
        <Ionicons name="chevron-forward" size={20} color={theme.colors.textTertiary} />
      )}
    </TouchableOpacity>
  );
};

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { theme, isDark, themeMode, setThemeMode } = useTheme();
  const {
    notificationsEnabled,
    hapticFeedback,
    toggleNotifications,
    toggleHapticFeedback,
    resetSettings,
    setPermissionStatus,
  } = useSettingsStore();
  const { clearCompleted, disableAllReminders } = useTaskStore();

  const handleClearCompleted = () => {
    Alert.alert(
      'Clear Completed Tasks',
      'Are you sure you want to delete all completed tasks?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            clearCompleted();
            Alert.alert('Success', 'Completed tasks have been cleared');
          },
        },
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetSettings();
            Alert.alert('Success', 'Settings have been reset');
          },
        },
      ]
    );
  };

  const handleToggleNotifications = async () => {
    if (notificationsEnabled) {
      await NotificationService.cancelAllNotifications();
      disableAllReminders?.();
      toggleNotifications();
      setPermissionStatus('denied');
    } else {
      let status = await NotificationService.checkPermission();
      let granted = status === 'granted';
      if (!granted) {
        granted = await NotificationService.requestPermission();
        status = granted ? 'granted' : status;
      }
      if (granted) {
        toggleNotifications();
        setPermissionStatus(status);
      } else {
        Alert.alert(
          'Permission Denied',
          'Please enable notifications in your device settings to receive task reminders.',
          [{ text: 'OK' }]
        );
        setPermissionStatus(status);
      }
    }
  };

  const getThemeSubtitle = () => {
    if (isDark) return 'Dark';
    if (themeMode === 'system') return 'System';
    return 'Light';
  };

  const cycleTheme = () => {
    const modes: ThemeMode[] = ['light', 'dark', 'system'];
    const currentIndex = modes.indexOf(themeMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setThemeMode(modes[nextIndex]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={28} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Appearance Section */}
        <Animated.View entering={FadeInDown.delay(100)}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            Appearance
          </Text>
          <View style={[styles.card, { 
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow 
          }]}>
            <SettingItem
              icon="moon-outline"
              title="Dark Mode"
              subtitle={getThemeSubtitle()}
              showArrow
              onPress={cycleTheme}
              theme={theme}
            />
          </View>
        </Animated.View>

        {/* Notifications Section */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            Notifications
          </Text>
          <View style={[styles.card, { 
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow 
          }]}>
            <SettingItem
              icon="notifications-outline"
              title="Enable Notifications"
              subtitle="Get reminded about your tasks"
              value={notificationsEnabled}
              onToggle={handleToggleNotifications}
              theme={theme}
            />
          </View>
        </Animated.View>

        {/* Feedback Section */}
        <Animated.View entering={FadeInDown.delay(300)}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            Feedback
          </Text>
          <View style={[styles.card, { 
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow 
          }]}>
            <SettingItem
              icon="hand-left-outline"
              title="Haptic Feedback"
              subtitle="Vibrate on interactions"
              value={hapticFeedback}
              onToggle={toggleHapticFeedback}
              theme={theme}
            />
          </View>
        </Animated.View>

        {/* Data Management Section */}
        <Animated.View entering={FadeInDown.delay(400)}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            Data Management
          </Text>
          <View style={[styles.card, { 
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow 
          }]}>
            <TouchableOpacity
              onPress={handleClearCompleted}
              style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: theme.colors.errorContainer }]}>
                <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
              </View>
              <View style={styles.textContainer}>
                <Text style={[styles.settingTitle, { color: theme.colors.error }]}>
                  Clear Completed Tasks
                </Text>
                <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                  Delete all completed tasks
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleResetSettings}
              style={styles.settingItem}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: theme.colors.warningContainer }]}>
                <Ionicons name="refresh-outline" size={20} color={theme.colors.warning} />
              </View>
              <View style={styles.textContainer}>
                <Text style={[styles.settingTitle, { color: theme.colors.warning }]}>
                  Reset Settings
                </Text>
                <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                  Restore default settings
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* About Section */}
        <Animated.View entering={FadeInDown.delay(500)}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            About
          </Text>
          <View style={[styles.card, { 
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow 
          }]}>
            <View style={styles.aboutContainer}>
              <View style={[styles.appIcon, { backgroundColor: theme.colors.primary }]}>
                <Ionicons name="checkmark-done" size={24} color={theme.colors.textInverse} />
              </View>
              <View style={styles.appInfo}>
                <Text style={[styles.appName, { color: theme.colors.text }]}>To-Do List</Text>
                <Text style={[styles.appSubtitle, { color: theme.colors.textSecondary }]}>
                  Schedule Planner
                </Text>
              </View>
            </View>
            <View style={[styles.versionContainer, { borderTopColor: theme.colors.border }]}>
              <Text style={[styles.versionText, { color: theme.colors.textSecondary }]}>
                Version 1.0.0
              </Text>
              <Text style={[styles.buildText, { color: theme.colors.textTertiary }]}>
                Built with React Native & Expo
              </Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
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
    paddingTop: 12,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 24,
    marginBottom: 8,
    marginHorizontal: 20,
  },
  card: {
    borderRadius: 16,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  aboutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  appIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appInfo: {
    marginLeft: 16,
  },
  appName: {
    fontSize: 18,
    fontWeight: '600',
  },
  appSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  versionContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    paddingBottom: 16,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 14,
  },
  buildText: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
  },
  bottomSpacing: {
    height: 48,
  },
});

export default SettingsScreen;
