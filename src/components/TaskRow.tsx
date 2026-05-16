import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeInDown,
} from 'react-native-reanimated';
import { AnimatedCheckbox } from './AnimatedCheckbox';
import { Task } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../utils/theme';
import { formatDuration, getDaysCarriedOver } from '../utils/dates';

interface TaskRowProps {
  task: Task;
  isNext?: boolean;
  onToggle: (id: string) => void;
  onPress: (id: string) => void;
  onDelete: (id: string) => void;
  index?: number;
  readOnly?: boolean;
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  isNext = false,
  onToggle,
  onPress,
  onDelete,
  index = 0,
  readOnly = false,
}) => {
  const opacity = useSharedValue(task.completed ? 0.5 : 1);

  useEffect(() => {
    opacity.value = withTiming(task.completed ? 0.5 : 1, { duration: 300 });
  }, [task.completed]);

  const textStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const confirmDelete = () => {
    if (readOnly) return;
    Alert.alert('Delete task?', `"${task.title}"`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(task.id) },
    ]);
  };

  const daysCarried =
    task.originalCreatedAt && !task.completed
      ? getDaysCarriedOver(task.originalCreatedAt)
      : 0;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50)
        .duration(300)
        .springify()}
    >
      <TouchableOpacity
        style={[styles.container, isNext && styles.nextContainer]}
        onPress={() => onPress(task.id)}
        onLongPress={confirmDelete}
        activeOpacity={0.7}
        disabled={readOnly}
      >
        <View style={styles.checkboxArea}>
          <AnimatedCheckbox
            checked={task.completed}
            onToggle={() => onToggle(task.id)}
            size={22}
          />
        </View>
        <Animated.View style={[styles.textContainer, textStyle]}>
          <Text
            style={[
              styles.title,
              isNext && !task.completed && styles.titleNext,
              task.completed && styles.titleCompleted,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          <View style={styles.meta}>
            {isNext && !task.completed && (
              <View style={styles.nextBadge}>
                <Text style={styles.nextBadgeText}>NEXT UP</Text>
              </View>
            )}
            {daysCarried > 0 && (
              <View style={styles.carriedBadge}>
                <Text style={styles.carriedBadgeText}>
                  ↻ {daysCarried}d ago
                </Text>
              </View>
            )}
            {task.duration != null && (
              <Text style={styles.duration}>{formatDuration(task.duration)}</Text>
            )}
          </View>
        </Animated.View>
        {!readOnly && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={confirmDelete}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.deleteBtnText}>×</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  nextContainer: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  checkboxArea: { marginRight: Spacing.md },
  textContainer: { flex: 1 },
  title: { ...Typography.bodyMedium, color: Colors.textPrimary },
  titleNext: { ...Typography.title, color: Colors.textPrimary },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  nextBadge: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  nextBadgeText: {
    ...Typography.tiny,
    color: Colors.white,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  carriedBadge: {
    backgroundColor: '#FFE8D6',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  carriedBadgeText: {
    ...Typography.tiny,
    color: '#B85C00',
    fontWeight: '600',
  },
  duration: { ...Typography.caption, color: Colors.textSecondary },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  deleteBtnText: {
    fontSize: 22,
    color: Colors.textTertiary,
    lineHeight: 24,
    fontWeight: '300',
  },
});
