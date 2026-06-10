import dayjs from 'dayjs';
import { RepeatConfig, RepeatType, Task } from '../types';

export const REPEAT_OPTIONS: { value: RepeatType; label: string; description: string }[] = [
  { value: 'none', label: 'Does not repeat', description: 'One-time task' },
  { value: 'daily', label: 'Daily', description: 'Repeats every day' },
  { value: 'weekly', label: 'Weekly', description: 'Repeats every week' },
  { value: 'monthly', label: 'Monthly', description: 'Repeats every month' },
];

export function getRepeatLabel(repeat: RepeatType): string {
  const option = REPEAT_OPTIONS.find(opt => opt.value === repeat);
  return option?.label || 'Does not repeat';
}

export function getRepeatDescription(repeat: RepeatType): string {
  const option = REPEAT_OPTIONS.find(opt => opt.value === repeat);
  return option?.description || '';
}

export function createRepeatConfig(type: Exclude<RepeatType, 'none'>, interval?: number): RepeatConfig {
  return {
    type,
    interval: interval ?? 1,
  };
}

export function calculateNextDueDate(currentDueDate: string, repeat: RepeatType): string {
  if (repeat === 'none') {
    return currentDueDate;
  }

  const baseDate = dayjs(currentDueDate);
  let nextDate: dayjs.Dayjs;

  switch (repeat) {
    case 'daily':
      nextDate = baseDate.add(1, 'day');
      break;
    case 'weekly':
      nextDate = baseDate.add(1, 'week');
      break;
    case 'monthly':
      nextDate = baseDate.add(1, 'month');
      break;
    default:
      nextDate = baseDate;
  }

  return nextDate.format('YYYY-MM-DD');
}

export function shouldGenerateNextTask(task: Task): boolean {
  return (
    task.completed &&
    task.repeat !== 'none' &&
    task.repeatConfig !== null &&
    task.repeatConfig !== undefined
  );
}

export function generateNextOccurrence(task: Task): Omit<Task, 'id' | 'createdAt' | 'updatedAt'> {
  const nextDueDate = calculateNextDueDate(task.dueDate, task.repeat);

  return {
    title: task.title,
    notes: task.notes,
    category: task.category,
    dueDate: nextDueDate,
    dueTime: task.dueTime,
    reminderEnabled: task.reminderEnabled,
    reminderTime: task.reminderTime,
    priority: task.priority,
    repeat: task.repeat,
    repeatConfig: task.repeatConfig,
    completed: false,
    subtasks: [],
    attachments: task.attachments,
  };
}
