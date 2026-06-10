import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import { NEO_GAMIFICATION } from '../theme/neoTokens';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Achievement {
  id: string;
  type: 'streak' | 'tasks' | 'xp' | 'category';
  threshold: number;
  progress: number;
  completed: boolean;
  completedAt?: string;
}

interface GamificationState {
  // XP and Level
  xp: number;
  level: number;
  totalXpEarned: number;
  
  // Streak
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  
  // Rank
  rank: string;
  rankIndex: number;
  
  // Badges and Achievements
  badges: Badge[];
  achievements: Achievement[];
  
  // Daily Stats
  dailyXpEarned: number;
  dailyTasksCompleted: number;
  lastResetDate: string;
  
  // Actions
  addXP: (amount: number, reason?: string) => void;
  updateStreak: () => void;
  checkLevelUp: () => void;
  checkRankUp: () => void;
  completeTask: (priority: 'low' | 'medium' | 'high') => void;
  checkAchievements: () => void;
  addBadge: (badge: Badge) => void;
  resetDailyStats: () => void;
  getProgressToNextLevel: () => number;
  getProgressToNextRank: () => number;
}

const RANKS = NEO_GAMIFICATION.ranks;
const LEVEL_THRESHOLDS = NEO_GAMIFICATION.levelThresholds;

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'streak_3', type: 'streak', threshold: 3, progress: 0, completed: false },
  { id: 'streak_7', type: 'streak', threshold: 7, progress: 0, completed: false },
  { id: 'streak_30', type: 'streak', threshold: 30, progress: 0, completed: false },
  { id: 'streak_100', type: 'streak', threshold: 100, progress: 0, completed: false },
  { id: 'tasks_10', type: 'tasks', threshold: 10, progress: 0, completed: false },
  { id: 'tasks_50', type: 'tasks', threshold: 50, progress: 0, completed: false },
  { id: 'tasks_100', type: 'tasks', threshold: 100, progress: 0, completed: false },
  { id: 'tasks_500', type: 'tasks', threshold: 500, progress: 0, completed: false },
  { id: 'xp_1000', type: 'xp', threshold: 1000, progress: 0, completed: false },
  { id: 'xp_5000', type: 'xp', threshold: 5000, progress: 0, completed: false },
  { id: 'xp_10000', type: 'xp', threshold: 10000, progress: 0, completed: false },
];

const getRankFromXP = (xp: number): { rank: string; index: number } => {
  let rankIndex = 0;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      rankIndex = Math.min(i, RANKS.length - 1);
      break;
    }
  }
  return { rank: RANKS[rankIndex], index: rankIndex };
};

const getLevelFromXP = (xp: number): number => {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      return i + 1;
    }
  }
  return 1;
};

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      // Initial state
      xp: 0,
      level: 1,
      totalXpEarned: 0,
      streak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      rank: RANKS[0],
      rankIndex: 0,
      badges: [],
      achievements: DEFAULT_ACHIEVEMENTS,
      dailyXpEarned: 0,
      dailyTasksCompleted: 0,
      lastResetDate: dayjs().format('YYYY-MM-DD'),

      addXP: (amount: number, reason?: string) => {
        const state = get();
        const newXp = state.xp + amount;
        const newTotalXp = state.totalXpEarned + amount;
        const newDailyXp = state.dailyXpEarned + amount;

        set({
          xp: newXp,
          totalXpEarned: newTotalXp,
          dailyXpEarned: newDailyXp,
        });

        get().checkLevelUp();
        get().checkRankUp();
        
        // Update XP achievement progress
        set((state) => ({
          achievements: state.achievements.map((a) =>
            a.type === 'xp' && !a.completed
              ? { ...a, progress: newTotalXp }
              : a
          ),
        }));
        get().checkAchievements();
      },

      updateStreak: () => {
        const state = get();
        const today = dayjs().format('YYYY-MM-DD');
        const lastActive = state.lastActiveDate;

        if (lastActive === today) {
          return;
        }

        const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');
        let newStreak = 1;

        if (lastActive === yesterday) {
          newStreak = state.streak + 1;
        }

        const newLongestStreak = Math.max(newStreak, state.longestStreak);

        set({
          streak: newStreak,
          longestStreak: newLongestStreak,
          lastActiveDate: today,
        });

        // Update streak achievement progress
        set((state) => ({
          achievements: state.achievements.map((a) =>
            a.type === 'streak' && !a.completed
              ? { ...a, progress: newStreak }
              : a
          ),
        }));
        get().checkAchievements();

        // Award streak XP bonus
        if (newStreak > 1) {
          const streakBonus = newStreak * NEO_GAMIFICATION.xpPerStreakDay;
          get().addXP(streakBonus, 'streak_bonus');
        }
      },

      checkLevelUp: () => {
        const state = get();
        const newLevel = getLevelFromXP(state.xp);
        
        if (newLevel > state.level) {
          set({ level: newLevel });
        }
      },

      checkRankUp: () => {
        const state = get();
        const { rank, index } = getRankFromXP(state.totalXpEarned);
        
        if (index > state.rankIndex) {
          set({ rank, rankIndex: index });
        }
      },

      completeTask: (priority: 'low' | 'medium' | 'high') => {
        const state = get();
        
        // Calculate XP based on priority
        const xpGain = priority === 'high' 
          ? NEO_GAMIFICATION.xpPerPriorityTask 
          : priority === 'medium' 
            ? NEO_GAMIFICATION.xpPerTask 
            : Math.floor(NEO_GAMIFICATION.xpPerTask * 0.5);

        get().addXP(xpGain, 'task_complete');
        get().updateStreak();

        // Update daily tasks
        set({ dailyTasksCompleted: state.dailyTasksCompleted + 1 });

        // Update task achievement progress
        set((state) => ({
          achievements: state.achievements.map((a) =>
            a.type === 'tasks' && !a.completed
              ? { ...a, progress: a.progress + 1 }
              : a
          ),
        }));
        get().checkAchievements();
      },

      checkAchievements: () => {
        const state = get();
        const today = dayjs().format('YYYY-MM-DD');

        const updatedAchievements = state.achievements.map((a) => {
          if (!a.completed && a.progress >= a.threshold) {
            // Award XP for achievement
            const achievementXP = a.threshold * 10;
            get().addXP(achievementXP, `achievement_${a.id}`);
            
            return {
              ...a,
              completed: true,
              completedAt: today,
            };
          }
          return a;
        });

        set({ achievements: updatedAchievements });
      },

      addBadge: (badge: Badge) => {
        const state = get();
        if (!state.badges.find((b) => b.id === badge.id)) {
          set({ badges: [...state.badges, badge] });
        }
      },

      resetDailyStats: () => {
        const today = dayjs().format('YYYY-MM-DD');
        const state = get();
        
        if (state.lastResetDate !== today) {
          set({
            dailyXpEarned: 0,
            dailyTasksCompleted: 0,
            lastResetDate: today,
          });
        }
      },

      getProgressToNextLevel: () => {
        const state = get();
        const currentLevelThreshold = LEVEL_THRESHOLDS[state.level - 1] || 0;
        const nextLevelThreshold = LEVEL_THRESHOLDS[state.level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
        
        const progress = state.xp - currentLevelThreshold;
        const needed = nextLevelThreshold - currentLevelThreshold;
        
        return Math.min(100, Math.round((progress / needed) * 100));
      },

      getProgressToNextRank: () => {
        const state = get();
        const currentThreshold = LEVEL_THRESHOLDS[state.rankIndex] || 0;
        const nextThreshold = LEVEL_THRESHOLDS[state.rankIndex + 1] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
        
        const progress = state.totalXpEarned - currentThreshold;
        const needed = nextThreshold - currentThreshold;
        
        return Math.min(100, Math.round((progress / needed) * 100));
      },
    }),
    {
      name: 'gamification-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useGamificationStore;
