export const getTodayString = (): string => {
  return formatDate(new Date());
};

export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

export const formatTimer = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export const getLast52Weeks = (): string[] => {
  const dates: string[] = [];
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 363);
  const dayOfWeek = start.getDay();
  start.setDate(start.getDate() - dayOfWeek);
  const current = new Date(start);
  while (current <= today) {
    dates.push(formatDate(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

export const getMonthLabel = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleString('default', { month: 'short' });
};

export const getRelativeDayLabel = (dateStr: string): string => {
  const today = new Date();
  const targetDate = new Date(dateStr + 'T00:00:00');
  const diffMs = today.setHours(0, 0, 0, 0) - targetDate.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return 'Last week';

  return targetDate.toLocaleDateString('default', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
};

export const getDaysCarriedOver = (originalDate: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const orig = new Date(originalDate);
  orig.setHours(0, 0, 0, 0);
  const diffMs = today.getTime() - orig.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
};

export const formatFullDate = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('default', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};
