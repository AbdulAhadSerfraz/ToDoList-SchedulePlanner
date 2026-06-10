export type Priority = 'low' | 'medium' | 'high';
export type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly';
export type PredefinedCategory = 'personal' | 'work' | 'shopping' | 'health' | 'other';
export type Category = PredefinedCategory | string;

export interface RepeatConfig {
  type: Exclude<RepeatType, 'none'>;
  interval?: number;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  category: Category;
  dueDate: string;
  dueTime?: string;
  reminderEnabled: boolean;
  reminderId?: string;
  reminderTime?: string;
  priority: Priority;
  repeat: RepeatType;
  repeatConfig?: RepeatConfig | null;
  completed: boolean;
  subtasks: SubTask[];
  attachments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  createdAt: string;
}

export interface TaskFilter {
  date?: string;
  category?: Category;
  priority?: Priority;
  completed?: boolean;
  upcoming?: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserSettings {
  theme: ThemeMode;
  notificationsEnabled: boolean;
  defaultReminderTime: number;
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hapticFeedback: boolean;
  hasCompletedOnboarding: boolean;
  permissionStatus?: string;
}

export type RootStackParamList = {
  Main: { screen?: keyof MainTabParamList } | undefined;
  TaskDetail: { taskId?: string; date?: string };
  Settings: undefined;
  Onboarding: undefined;
  CategoryDetail: { category: Category };
  IconPicker: { categoryName: string; onSelect?: (category: string) => void };
  EditCategory: { categoryId: string; categoryName: string };
  CategoryList: { mode: 'edit' | 'select'; onSelect?: (category: Category) => void };
};

export type MainTabParamList = {
  Today: undefined;
  Tasks: undefined;
  Calendar: undefined;
  Profile: undefined;
};

export interface CalendarDay {
  date: string;
  tasks: Task[];
  hasOverdue: boolean;
}

export interface TaskStatistics {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  byCategory: Record<string, number>;
  byPriority: Record<Priority, number>;
  weeklyData: {
    day: string;
    completed: number;
    total: number;
  }[];
}
