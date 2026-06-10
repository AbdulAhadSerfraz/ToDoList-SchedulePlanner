import { Task, CustomCategory, UserSettings, Priority, RepeatType, PredefinedCategory } from '../types';

/**
 * Data Validation Utilities
 * Ensures data integrity when loading from storage
 */

// Valid enum values
const VALID_PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const VALID_REPEAT_TYPES: RepeatType[] = ['none', 'daily', 'weekly', 'monthly'];
const VALID_CATEGORIES: PredefinedCategory[] = ['personal', 'work', 'shopping', 'health', 'other'];
const VALID_THEME_MODES = ['light', 'dark', 'system'] as const;

/**
 * Validates and sanitizes a task object
 * Returns null if task is invalid beyond repair
 */
export function validateTask(data: unknown): Task | null {
  if (!data || typeof data !== 'object') return null;

  const task = data as Record<string, unknown>;

  // Required fields
  if (!task.id || typeof task.id !== 'string') return null;
  if (!task.title || typeof task.title !== 'string') return null;
  if (!task.dueDate || typeof task.dueDate !== 'string') return null;

  // Sanitize fields
  const sanitized: Task = {
    id: String(task.id).trim(),
    title: String(task.title).trim().substring(0, 200), // Limit length
    notes: typeof task.notes === 'string' ? task.notes.trim().substring(0, 2000) : '',
    category: validateCategory(task.category),
    dueDate: String(task.dueDate).trim(),
    dueTime: validateTime(task.dueTime),
    reminderEnabled: Boolean(task.reminderEnabled),
    reminderId: typeof task.reminderId === 'string' ? task.reminderId : undefined,
    reminderTime: validateTime(task.reminderTime),
    priority: validatePriority(task.priority),
    repeat: validateRepeatType(task.repeat),
    repeatConfig: validateRepeatConfig(task.repeatConfig),
    completed: Boolean(task.completed),
    subtasks: validateSubtasks(task.subtasks),
    attachments: validateAttachments(task.attachments),
    createdAt: validateDateString(task.createdAt) || new Date().toISOString(),
    updatedAt: validateDateString(task.updatedAt) || new Date().toISOString(),
  };

  return sanitized;
}

/**
 * Validates category value
 */
function validateCategory(category: unknown): string {
  if (!category || typeof category !== 'string') return 'other';
  const normalized = category.toLowerCase().trim();
  return normalized || 'other';
}

/**
 * Validates time string (HH:MM format)
 */
function validateTime(time: unknown): string | undefined {
  if (!time || typeof time !== 'string') return undefined;
  const match = time.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return undefined;
  
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return undefined;
  }
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Validates priority value
 */
function validatePriority(priority: unknown): Priority {
  if (!priority || typeof priority !== 'string') return 'medium';
  const normalized = priority.toLowerCase().trim() as Priority;
  return VALID_PRIORITIES.includes(normalized) ? normalized : 'medium';
}

/**
 * Validates repeat type
 */
function validateRepeatType(repeat: unknown): RepeatType {
  if (!repeat || typeof repeat !== 'string') return 'none';
  const normalized = repeat.toLowerCase().trim() as RepeatType;
  return VALID_REPEAT_TYPES.includes(normalized) ? normalized : 'none';
}

/**
 * Validates repeat configuration
 */
function validateRepeatConfig(config: unknown): { type: Exclude<RepeatType, 'none'>; interval: number } | null {
  if (!config || typeof config !== 'object') return null;
  
  const cfg = config as Record<string, unknown>;
  const type = validateRepeatType(cfg.type);
  
  if (type === 'none') return null;
  
  const interval = typeof cfg.interval === 'number' && cfg.interval > 0 ? cfg.interval : 1;
  
  return { type: type as Exclude<RepeatType, 'none'>, interval };
}

/**
 * Validates subtasks array
 */
function validateSubtasks(subtasks: unknown): Task['subtasks'] {
  if (!Array.isArray(subtasks)) return [];
  
  return subtasks
    .filter(st => st && typeof st === 'object')
    .map(st => {
      const subtask = st as Record<string, unknown>;
      return {
        id: String(subtask.id || '').trim() || generateId(),
        title: String(subtask.title || '').trim().substring(0, 200),
        completed: Boolean(subtask.completed),
      };
    })
    .filter(st => st.title.length > 0); // Remove empty subtasks
}

/**
 * Validates attachments array
 */
function validateAttachments(attachments: unknown): string[] {
  if (!Array.isArray(attachments)) return [];
  
  return attachments
    .filter(att => typeof att === 'string')
    .map(att => String(att).trim())
    .filter(att => att.length > 0);
}

/**
 * Validates date string
 */
function validateDateString(date: unknown): string | null {
  if (!date || typeof date !== 'string') return null;
  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? null : date;
}

/**
 * Validates custom category
 */
export function validateCustomCategory(data: unknown): CustomCategory | null {
  if (!data || typeof data !== 'object') return null;

  const cat = data as Record<string, unknown>;

  if (!cat.id || typeof cat.id !== 'string') return null;
  if (!cat.name || typeof cat.name !== 'string') return null;

  return {
    id: String(cat.id).trim(),
    name: String(cat.name).trim().substring(0, 50),
    icon: typeof cat.icon === 'string' ? cat.icon.trim().substring(0, 50) : 'pricetag',
    color: typeof cat.color === 'string' ? cat.color.trim() : '#6b7280',
    bgColor: typeof cat.bgColor === 'string' ? cat.bgColor.trim() : '#f3f4f6',
    createdAt: validateDateString(cat.createdAt) || new Date().toISOString(),
  };
}

/**
 * Validates user settings
 */
export function validateUserSettings(data: unknown): UserSettings {
  const defaults: UserSettings = {
    theme: 'system',
    notificationsEnabled: true,
    defaultReminderTime: 10,
    weekStartsOn: 0,
    hapticFeedback: true,
    hasCompletedOnboarding: false,
    permissionStatus: 'undetermined',
  };

  if (!data || typeof data !== 'object') return defaults;

  const settings = data as Record<string, unknown>;

  return {
    theme: VALID_THEME_MODES.includes(settings.theme as typeof VALID_THEME_MODES[number]) 
      ? settings.theme as UserSettings['theme']
      : defaults.theme,
    notificationsEnabled: typeof settings.notificationsEnabled === 'boolean' 
      ? settings.notificationsEnabled 
      : defaults.notificationsEnabled,
    defaultReminderTime: typeof settings.defaultReminderTime === 'number' && settings.defaultReminderTime > 0
      ? settings.defaultReminderTime
      : defaults.defaultReminderTime,
    weekStartsOn: typeof settings.weekStartsOn === 'number' && settings.weekStartsOn >= 0 && settings.weekStartsOn <= 6
      ? settings.weekStartsOn as UserSettings['weekStartsOn']
      : defaults.weekStartsOn,
    hapticFeedback: typeof settings.hapticFeedback === 'boolean'
      ? settings.hapticFeedback
      : defaults.hapticFeedback,
    hasCompletedOnboarding: typeof settings.hasCompletedOnboarding === 'boolean'
      ? settings.hasCompletedOnboarding
      : defaults.hasCompletedOnboarding,
    permissionStatus: typeof settings.permissionStatus === 'string'
      ? settings.permissionStatus
      : defaults.permissionStatus,
  };
}

/**
 * Validates array of tasks
 */
export function validateTasks(data: unknown[]): Task[] {
  if (!Array.isArray(data)) return [];
  
  return data
    .map(task => validateTask(task))
    .filter((task): task is Task => task !== null);
}

/**
 * Validates array of custom categories
 */
export function validateCustomCategories(data: unknown[]): CustomCategory[] {
  if (!Array.isArray(data)) return [];
  
  return data
    .map(cat => validateCustomCategory(cat))
    .filter((cat): cat is CustomCategory => cat !== null);
}

/**
 * Simple ID generator
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Migration function for task data
 * Handles schema updates gracefully
 */
export function migrateTasks(tasks: unknown[]): Task[] {
  // Version 1.0.0: Initial schema
  const validated = validateTasks(tasks);
  
  // Future migrations can be added here
  // Example: if (version === '1.0.0') { ... }
  
  return validated;
}

/**
 * Migration function for settings
 */
export function migrateSettings(settings: unknown): UserSettings {
  return validateUserSettings(settings);
}

/**
 * Migration function for categories
 */
export function migrateCategories(categories: unknown[]): CustomCategory[] {
  return validateCustomCategories(categories);
}

export default {
  validateTask,
  validateTasks,
  validateCustomCategory,
  validateCustomCategories,
  validateUserSettings,
  migrateTasks,
  migrateSettings,
  migrateCategories,
};
