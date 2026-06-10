import React, { useRef } from 'react';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, View, StyleSheet, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { RootStackParamList, MainTabParamList } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { useTheme, NEO_COLORS, NEO_SHADOWS, NEO_BORDERS, NEO_RADIUS } from '../../theme';
import { AnalyticsService } from '../../services';

// Screens
import TodayScreen from '../screens/TodayScreen';
import TasksScreen from '../screens/TasksScreen';
import CalendarScreen from '../screens/CalendarScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import CategoryDetailScreen from '../screens/CategoryDetailScreen';
import IconPickerScreen from '../screens/IconPickerScreen';
import EditCategoryScreen from '../screens/EditCategoryScreen';
import CategoryListScreen from '../screens/CategoryListScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabBarIconProps {
  name: string;
  color: string;
  size: number;
  focused: boolean;
  isDark: boolean;
}

const TabBarIcon: React.FC<TabBarIconProps> = ({ name, color, size, focused, isDark }) => {
  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;

  return (
    <View style={styles.tabIconContainer}>
      <View
        style={[
          styles.tabIconBackground,
          focused && {
            backgroundColor: NEO_COLORS.primary,
            borderWidth: NEO_BORDERS.base,
            borderColor: borderColor,
            ...NEO_SHADOWS.soft,
          },
        ]}
      >
        <Ionicons
          name={name as any}
          size={focused ? size + 2 : size}
          color={focused ? NEO_COLORS.textInverse : color}
        />
      </View>
    </View>
  );
};

const MainTabs = () => {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const borderColor = isDark ? NEO_COLORS.textInverse : NEO_COLORS.border;
  const bgColor = isDark ? NEO_COLORS.surfaceDark : NEO_COLORS.surfaceLight;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: bgColor,
          borderTopWidth: NEO_BORDERS.base,
          borderBottomWidth: NEO_BORDERS.base,
          borderColor: borderColor,
          height: 72 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 8,
          marginHorizontal: 16,
          marginBottom: 16,
          borderRadius: NEO_RADIUS.card,
          ...NEO_SHADOWS.softLift,
        },
        tabBarActiveTintColor: NEO_COLORS.primary,
        tabBarInactiveTintColor: isDark ? NEO_COLORS.textTertiary : NEO_COLORS.textSecondary,
        tabBarLabelStyle: {
          fontSize: 9,
          fontWeight: '800',
          marginTop: 2,
          letterSpacing: 0.1,
          textTransform: 'uppercase',
        },
      })}
    >
      <Tab.Screen
        name="Today"
        component={TodayScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon
              name={focused ? 'today' : 'today-outline'}
              color={color}
              size={size}
              focused={focused}
              isDark={isDark}
            />
          ),
          tabBarLabel: 'Hub',
        }}
      />
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon
              name={focused ? 'checkbox' : 'checkbox-outline'}
              color={color}
              size={size}
              focused={focused}
              isDark={isDark}
            />
          ),
          tabBarLabel: 'Log',
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon
              name={focused ? 'calendar' : 'calendar-outline'}
              color={color}
              size={size}
              focused={focused}
              isDark={isDark}
            />
          ),
          tabBarLabel: 'Plan',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon
              name={focused ? 'person' : 'person-outline'}
              color={color}
              size={size}
              focused={focused}
              isDark={isDark}
            />
          ),
          tabBarLabel: 'Me',
        }}
      />
    </Tab.Navigator>
  );
};

const RootNavigator = () => {
  const { hasCompletedOnboarding } = useSettingsStore();
  const { theme, isDark } = useTheme();
  const navigationRef = useNavigationContainerRef();
  const routeNameRef = useRef<string | undefined>();

  const handleStateChange = () => {
    const previousRouteName = routeNameRef.current;
    const currentRouteName = navigationRef.getCurrentRoute()?.name;

    if (previousRouteName !== currentRouteName && currentRouteName) {
      routeNameRef.current = currentRouteName;
      AnalyticsService.trackScreen(currentRouteName);
    }
  };

  return (
    <NavigationContainer ref={navigationRef} onStateChange={handleStateChange}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: theme.colors.background,
          },
        }}
      >
        {!hasCompletedOnboarding && (
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{ animation: 'fade' }}
          />
        )}
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="TaskDetail"
          component={TaskDetailScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="CategoryDetail"
          component={CategoryDetailScreen}
          options={{
            presentation: 'card',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="IconPicker"
          component={IconPickerScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="EditCategory"
          component={EditCategoryScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="CategoryList"
          component={CategoryListScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconBackground: {
    width: 44,
    height: 44,
    borderRadius: NEO_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default RootNavigator;
