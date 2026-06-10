import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings, ThemeMode } from '../types';
import { validateUserSettings } from '../utils/validation';

/**
 * Settings State Interface
 */
interface SettingsState extends UserSettings {
  error: string | null;
  isHydrated: boolean;

  // Actions
  setTheme: (theme: ThemeMode) => void;
  toggleNotifications: () => void;
  setDefaultReminderTime: (minutes: number) => void;
  setWeekStartsOn: (day: 0 | 1 | 2 | 3 | 4 | 5 | 6) => void;
  toggleHapticFeedback: () => void;
  completeOnboarding: () => void;
  resetSettings: () => void;
  setPermissionStatus: (status: string) => void;
  clearError: () => void;
}

/**
 * Default settings
 */
const defaultSettings: UserSettings = {
  theme: 'system',
  notificationsEnabled: true,
  defaultReminderTime: 10,
  weekStartsOn: 0,
  hapticFeedback: true,
  hasCompletedOnboarding: false,
  permissionStatus: 'undetermined',
};

/**
 * Valid theme modes
 */
const VALID_THEME_MODES: ThemeMode[] = ['light', 'dark', 'system'];

/**
 * Valid permission statuses
 */
const VALID_PERMISSION_STATUSES = ['granted', 'denied', 'undetermined', 'error'] as const;

/**
 * Production-grade Settings Store
 * Features:
 * - Data validation
 * - Safe state updates
 * - Error handling
 */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Initial state
      ...defaultSettings,
      error: null,
      isHydrated: false,

      /**
       * Set theme mode
       */
      setTheme: (theme) => {
        if (!VALID_THEME_MODES.includes(theme)) {
          set({ error: 'Invalid theme mode' });
          return;
        }
        set({ theme, error: null });
      },

      /**
       * Toggle notifications
       */
      toggleNotifications: () => {
        set((state) => ({
          notificationsEnabled: !state.notificationsEnabled,
          error: null,
        }));
      },

      /**
       * Set default reminder time
       */
      setDefaultReminderTime: (minutes) => {
        if (typeof minutes !== 'number' || minutes < 1 || minutes > 1440) {
          set({ error: 'Reminder time must be between 1 and 1440 minutes' });
          return;
        }
        set({ defaultReminderTime: minutes, error: null });
      },

      /**
       * Set week start day
       */
      setWeekStartsOn: (day) => {
        if (![0, 1, 2, 3, 4, 5, 6].includes(day)) {
          set({ error: 'Invalid day of week' });
          return;
        }
        set({ weekStartsOn: day, error: null });
      },

      /**
       * Toggle haptic feedback
       */
      toggleHapticFeedback: () => {
        set((state) => ({
          hapticFeedback: !state.hapticFeedback,
          error: null,
        }));
      },

      /**
       * Complete onboarding
       */
      completeOnboarding: () => {
        set({ hasCompletedOnboarding: true, error: null });
      },

      /**
       * Reset all settings to defaults
       */
      resetSettings: () => {
        set({ ...defaultSettings, error: null });
      },

      /**
       * Set notification permission status
       */
      setPermissionStatus: (status) => {
        set({ permissionStatus: status, error: null });
      },

      /**
       * Clear error state
       */
      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        // Validate and sanitize settings after rehydration
        if (state) {
          const validated = validateUserSettings(state);
          Object.assign(state, validated, { isHydrated: true, error: null });
        }
      },
    }
  )
);

export default useSettingsStore;
