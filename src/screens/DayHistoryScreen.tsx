import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useMomentumStore } from '../store/useMomentumStore';
import { RootStackParamList, Task } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../utils/theme';
import { formatDuration, formatFullDate } from '../utils/dates';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type DayHistoryRouteProp = RouteProp<RootStackParamList, 'DayHistory'>;

export const DayHistoryScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<DayHistoryRouteProp>();
  const { date } = route.params;

  const { getTasksForDate, dayStats } = useMomentumStore();
  const tasks = getTasksForDate(date);
  const stat = dayStats.find((d) => d.date === date);
  const completedCount = stat?.tasksCompletedCount ?? 0;

  const completedTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.completed &&
          t.completedAt &&
          t.completedAt.startsWith(date)
      ),
    [tasks, date]
  );

  const otherTasks = useMemo(
    () => tasks.filter((t) => !completedTasks.find((c) => c.id === t.id)),
    [tasks, completedTasks]
  );

  return (
    <SafeAreaView style={styles.safe}>
      <Animated.View style={styles.container} entering={FadeIn.duration(300)}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.dateLabel}>{formatFullDate(date)}</Text>
            <Text style={styles.summary}>
              {completedCount > 0
                ? `${completedCount} task${completedCount > 1 ? 's' : ''} completed`
                : 'No tasks completed'}
            </Text>
          </View>
        </View>

        {completedTasks.length === 0 && otherTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>—</Text>
            <Text style={styles.emptyTitle}>Nothing here</Text>
            <Text style={styles.emptySubtitle}>
              No tasks were recorded on this day
            </Text>
          </View>
        ) : (
          <FlatList
            data={[
              ...(completedTasks.length > 0
                ? [{ type: 'header' as const, label: 'COMPLETED' }]
                : []),
              ...completedTasks.map((t) => ({ type: 'task' as const, task: t })),
              ...(otherTasks.length > 0
                ? [{ type: 'header' as const, label: 'OTHER ACTIVITY' }]
                : []),
              ...otherTasks.map((t) => ({ type: 'task' as const, task: t })),
            ]}
            keyExtractor={(item, index) =>
              item.type === 'header' ? `h-${item.label}` : `t-${item.task.id}`
            }
            renderItem={({ item, index }) => {
              if (item.type === 'header') {
                return (
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionHeaderText}>{item.label}</Text>
                  </View>
                );
              }
              const task = item.task;
              return (
                <Animated.View
                  style={styles.taskRow}
                  entering={FadeInDown.delay(index * 30).duration(300)}
                >
                  <View
                    style={[
                      styles.checkIcon,
                      task.completed && styles.checkIconCompleted,
                    ]}
                  >
                    {task.completed && <Text style={styles.checkMark}>✓</Text>}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.taskTitle,
                        task.completed && styles.taskTitleCompleted,
                      ]}
                    >
                      {task.title}
                    </Text>
                    {task.duration != null && (
                      <Text style={styles.taskDuration}>
                        {formatDuration(task.duration)}
                      </Text>
                    )}
                  </View>
                </Animated.View>
              );
            }}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backBtnText: { fontSize: 20, color: Colors.textSecondary },
  dateLabel: {
    ...Typography.title,
    color: Colors.textPrimary,
  },
  summary: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  sectionHeader: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  sectionHeaderText: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
    letterSpacing: 0.8,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  checkIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  checkIconCompleted: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkMark: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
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
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 48,
    color: Colors.textTertiary,
    marginBottom: Spacing.md,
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
  },
});
