import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useMomentumStore } from '../store/useMomentumStore';
import { Task } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../utils/theme';
import { formatDuration, getRelativeDayLabel, formatDate } from '../utils/dates';

type Filter = 'all' | 'completed' | 'pending';

export const AllTasksScreen: React.FC = () => {
  const { getAllTasks } = useMomentumStore();
  const allTasks = getAllTasks();
  const [filter, setFilter] = useState<Filter>('all');

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return allTasks;
    if (filter === 'completed') return allTasks.filter((t) => t.completed);
    return allTasks.filter((t) => !t.completed);
  }, [allTasks, filter]);

  // Group by date
  const grouped = useMemo(() => {
    const map = new Map<string, Task[]>();
    filteredTasks.forEach((task) => {
      const date = formatDate(new Date(task.createdAt));
      if (!map.has(date)) map.set(date, []);
      map.get(date)!.push(task);
    });
    return Array.from(map.entries()).map(([date, tasks]) => ({ date, tasks }));
  }, [filteredTasks]);

  type ListItem =
    | { type: 'header'; date: string }
    | { type: 'task'; task: Task };

  const flatItems: ListItem[] = [];
  grouped.forEach(({ date, tasks }) => {
    flatItems.push({ type: 'header', date });
    tasks.forEach((task) => flatItems.push({ type: 'task', task }));
  });

  const totalCount = allTasks.length;
  const completedCount = allTasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>All Tasks</Text>
        <Text style={styles.screenSubtitle}>
          {totalCount} total · {completedCount} done · {pendingCount} pending
        </Text>
      </View>

      <View style={styles.filterRow}>
        {(['all', 'pending', 'completed'] as Filter[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === f && styles.filterChipTextActive,
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={flatItems}
        keyExtractor={(item, index) =>
          item.type === 'header' ? `h-${item.date}` : `t-${item.task.id}`
        }
        renderItem={({ item, index }) => {
          if (item.type === 'header') {
            return (
              <Animated.View
                style={styles.dateHeader}
                entering={FadeInDown.delay(index * 20).duration(300)}
              >
                <Text style={styles.dateHeaderText}>
                  {getRelativeDayLabel(item.date)}
                </Text>
              </Animated.View>
            );
          }
          const task = item.task;
          return (
            <Animated.View
              style={styles.taskRow}
              entering={FadeInDown.delay(index * 20).duration(300)}
            >
              <View
                style={[
                  styles.taskDot,
                  task.completed && styles.taskDotCompleted,
                ]}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.taskTitle,
                    task.completed && styles.taskTitleCompleted,
                  ]}
                  numberOfLines={2}
                >
                  {task.title}
                </Text>
                {task.duration != null && (
                  <Text style={styles.taskDuration}>
                    {formatDuration(task.duration)}
                  </Text>
                )}
              </View>
              {task.completed && <Text style={styles.checkIcon}>✓</Text>}
            </Animated.View>
          );
        }}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>∅</Text>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptySubtitle}>
              Add tasks on the Today screen to see them here
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  screenTitle: { ...Typography.displayMedium, color: Colors.textPrimary },
  screenSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
  },
  filterChipTextActive: { color: Colors.white },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
    flexGrow: 1,
  },
  dateHeader: {
    paddingVertical: Spacing.sm,
    marginTop: Spacing.sm,
  },
  dateHeaderText: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
    ...Shadows.card,
  },
  taskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginRight: Spacing.md,
  },
  taskDotCompleted: {
    backgroundColor: Colors.border,
  },
  taskTitle: { ...Typography.bodyMedium, color: Colors.textPrimary },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  taskDuration: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  checkIcon: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyEmoji: {
    fontSize: 32,
    color: Colors.textTertiary,
    marginBottom: Spacing.sm,
  },
  emptyTitle: {
    ...Typography.title,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
});
