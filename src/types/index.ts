export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
  originalCreatedAt?: string; // set when task is carried over from previous day
  duration?: number;
}

export interface DayStats {
  date: string;
  tasksCompletedCount: number;
}

export type RootStackParamList = {
  Main: undefined;
  Focus: { taskId: string };
  DayHistory: { date: string };
};

export type TabParamList = {
  Today: undefined;
  All: undefined;
  Progress: undefined;
};
