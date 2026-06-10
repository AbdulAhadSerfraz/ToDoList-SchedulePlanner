import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useColorScheme, Appearance, View, Text, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  Inter_900Black,
} from '@expo-google-fonts/inter';
import { Theme, ThemeMode, ThemeContextType } from './theme.types';
import { lightTheme } from './lightTheme';
import { darkTheme } from './darkTheme';
import { AnalyticsService } from '../services';
import { useSettingsStore } from '../store/settingsStore';
import { NEO_COLORS } from './neoTokens';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * Theme Provider with Inter Font Loading
 * Manages theme state and syncs with SettingsStore
 */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const { theme: storeTheme, setTheme: setStoreTheme } = useSettingsStore();
  const [isInitialized, setIsInitialized] = useState(false);

  // Load Inter fonts
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
  });

  // Sync theme from store on mount and when it changes
  useEffect(() => {
    if (storeTheme) {
      setIsInitialized(true);
    }
  }, [storeTheme]);

  // Determine current theme based on mode
  const currentTheme = React.useMemo(() => {
    const themeMode = storeTheme || 'system';
    if (themeMode === 'system') {
      return systemColorScheme === 'dark' ? darkTheme : lightTheme;
    }
    return themeMode === 'dark' ? darkTheme : lightTheme;
  }, [storeTheme, systemColorScheme]);

  const isDark = currentTheme.name === 'dark';

  // Set theme mode - updates both context and store
  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setStoreTheme(mode);
    
    try {
      AnalyticsService.trackEvent('theme_changed', {
        mode,
        is_dark: mode === 'dark' || (mode === 'system' && systemColorScheme === 'dark'),
      });
    } catch (error) {
      console.error('Failed to track theme change:', error);
    }
  }, [setStoreTheme, systemColorScheme]);

  // Toggle between light and dark
  const toggleTheme = useCallback(() => {
    const newMode = isDark ? 'light' : 'dark';
    setThemeMode(newMode);
  }, [isDark, setThemeMode]);

  // Listen to system theme changes when in system mode
  useEffect(() => {
    if (storeTheme !== 'system') return;

    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      // System theme changed, re-render will happen automatically
    });

    return () => subscription.remove();
  }, [storeTheme]);

  const contextValue: ThemeContextType = {
    theme: currentTheme,
    themeMode: storeTheme || 'system',
    isDark,
    setThemeMode,
    toggleTheme,
  };

  // Show loading state while fonts load
  if (!fontsLoaded && !fontError) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: isDark ? NEO_COLORS.backgroundDark : NEO_COLORS.backgroundLight }]}>
        <Text style={[styles.loadingText, { color: isDark ? NEO_COLORS.textInverse : NEO_COLORS.textPrimary }]}>
          Loading...
        </Text>
      </View>
    );
  }

  if (!isInitialized) {
    return null;
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

/**
 * Hook to access theme context
 */
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

/**
 * Hook to get current theme colors
 */
export const useThemeColors = () => {
  const { theme } = useTheme();
  return theme.colors;
};

/**
 * Hook to check if dark mode is active
 */
export const useIsDarkMode = (): boolean => {
  const { isDark } = useTheme();
  return isDark;
};

export default ThemeProvider;
