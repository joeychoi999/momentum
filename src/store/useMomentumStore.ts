import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, DayStats } from '../types';
import { generateId, getTodayString, formatDate } from '../utils/dates';

interface MomentumStore {
  tasks: Task[];
  dayStats: DayStats[];
  lastOpenedDate: string | null;

  addTask: (title: string, duration?: number) => void;
  completeTask: (id: string) => void;
  uncompleteTask: (id: string) => void;
  deleteTask: (id: string) => void;
  resetAll: () => void;
  carryOverTasks: () => void;

  getTodayTasks: () => Task[];
  getTasksForDate: (date: string) => Task[];
  getAllTasks: () => Task[];
  getTaskById: (id: string) => Task | undefined;
  getCurrentStreak: () => number;
  getLongestStreak: () => number;
}

const updateDayStats = (
  dayStats: DayStats[],
  date: string,
  count: number
): DayStats[] => {
  const existing = dayStats.find((d) => d.date === date);
  if (existing) {
    return dayStats.map((d) =>
      d.date === date ? { ...d, tasksCompletedCount: Math.max(0, count) } : d
    );
  }
  return [...dayStats, { date, tasksCompletedCount: Math.max(0, count) }];
};

export const useMomentumStore = create<MomentumStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      dayStats: [],
      lastOpenedDate: null,

      addTask: (title, duration) => {
        const task: Task = {
          id: generateId(),
          title: title.trim(),
          completed: false,
          createdAt: new Date().toISOString(),
          duration,
        };
        set((state) => ({ tasks: [task, ...state.tasks] }));
      },

      completeTask: (id) => {
        const today = getTodayString();
        set((state) => {
          const tasks = state.tasks.map((t) =>
            t.id === id
              ? { ...t, completed: true, completedAt: new Date().toISOString() }
              : t
          );
          const count = tasks.filter(
            (t) =>
              t.completed &&
              t.completedAt &&
              formatDate(new Date(t.completedAt)) === today
          ).length;
          return { tasks, dayStats: updateDayStats(state.dayStats, today, count) };
        });
      },

      uncompleteTask: (id) => {
        const today = getTodayString();
        set((state) => {
          const tasks = state.tasks.map((t) =>
            t.id === id ? { ...t, completed: false, completedAt: undefined } : t
          );
          const count = tasks.filter(
            (t) =>
              t.completed &&
              t.completedAt &&
              formatDate(new Date(t.completedAt)) === today
          ).length;
          return { tasks, dayStats: updateDayStats(state.dayStats, today, count) };
        });
      },

      deleteTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
      },

      resetAll: () => {
        set({ tasks: [], dayStats: [], lastOpenedDate: null });
      },

      carryOverTasks: () => {
        const today = getTodayString();
        const state = get();
        if (state.lastOpenedDate === today) return;

        const updated = state.tasks.map((t) => {
          if (t.completed) return t;
          const createdDate = formatDate(new Date(t.createdAt));
          if (createdDate === today) return t;
          return {
            ...t,
            createdAt: new Date().toISOString(),
            originalCreatedAt: t.originalCreatedAt || t.createdAt,
          };
        });

        set({ tasks: updated, lastOpenedDate: today });
      },

      getTodayTasks: () => {
        const today = getTodayString();
        return get().tasks.filter(
          (t) => formatDate(new Date(t.createdAt)) === today
        );
      },

      getTasksForDate: (date) => {
        return get().tasks.filter((t) => {
          const createdMatch = formatDate(new Date(t.createdAt)) === date;
          const completedMatch =
            t.completedAt && formatDate(new Date(t.completedAt)) === date;
          const originalMatch =
            t.originalCreatedAt &&
            formatDate(new Date(t.originalCreatedAt)) === date;
          return createdMatch || completedMatch || originalMatch;
        });
      },

      getAllTasks: () => {
        return [...get().tasks].sort((a, b) => {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
      },

      getTaskById: (id) => get().tasks.find((t) => t.id === id),

      getCurrentStreak: () => {
        const { dayStats } = get();
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const dateStr = formatDate(d);
          const stat = dayStats.find((s) => s.date === dateStr);
          if (stat && stat.tasksCompletedCount > 0) {
            streak++;
          } else if (i === 0) {
            continue;
          } else {
            break;
          }
        }
        return streak;
      },

      getLongestStreak: () => {
        const { dayStats } = get();
        if (dayStats.length === 0) return 0;
        const sorted = [...dayStats]
          .filter((d) => d.tasksCompletedCount > 0)
          .sort((a, b) => a.date.localeCompare(b.date));
        let longest = 0;
        let current = 0;
        let prevDate: Date | null = null;
        for (const stat of sorted) {
          const date = new Date(stat.date + 'T00:00:00');
          if (prevDate) {
            const diff =
              (date.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
            current = diff === 1 ? current + 1 : 1;
          } else {
            current = 1;
          }
          longest = Math.max(longest, current);
          prevDate = date;
        }
        return longest;
      },
    }),
    {
      name: 'momentum-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
