import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMomentumStore } from '../store/useMomentumStore';
import { TaskRow } from '../components/TaskRow';
import { Task, RootStackParamList } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../utils/theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const TodayScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const [inputText, setInputText] = useState('');
  const [durationText, setDurationText] = useState('');
  const [showDuration, setShowDuration] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const {
    addTask,
    completeTask,
    uncompleteTask,
    deleteTask,
    getTodayTasks,
    getCurrentStreak,
    resetAll,
    carryOverTasks,
  } = useMomentumStore();

  // Carry over incomplete tasks on mount
  useEffect(() => {
    carryOverTasks();
  }, []);

  const todayTasks = getTodayTasks();
  const streak = getCurrentStreak();
  const pendingTasks = todayTasks.filter((t) => !t.completed);
  const completedTasks = todayTasks.filter((t) => t.completed);
  const carriedOverCount = pendingTasks.filter((t) => t.originalCreatedAt).length;
  const nextTask = pendingTasks[0] || null;

  const handleAddTask = useCallback(() => {
    const title = inputText.trim();
    if (!title) return;
    const parsed = parseInt(durationText, 10);
    const duration = !isNaN(parsed) && parsed > 0 ? parsed : undefined;
    addTask(title, duration);
    setInputText('');
    setDurationText('');
    setShowDuration(false);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
  }, [inputText, durationText, addTask]);

  const handleToggle = useCallback(
    (id: string) => {
      const task = todayTasks.find((t) => t.id === id);
      if (!task) return;
      if (task.completed) {
        uncompleteTask(id);
      } else {
        completeTask(id);
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (_) {}
      }
    },
    [todayTasks, completeTask, uncompleteTask]
  );

  const handleTaskPress = useCallback(
    (id: string) => {
      navigation.navigate('Focus', { taskId: id });
    },
    [navigation]
  );

  const handleReset = useCallback(() => {
    Alert.alert(
      'Reset everything?',
      'This will delete all tasks, progress, and the welcome screen flag. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            resetAll();
            await AsyncStorage.removeItem('momentum_onboarded');
            try {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            } catch (_) {}
            Alert.alert(
              'Reset complete',
              'Close and reopen the app to see the welcome screen.'
            );
          },
        },
      ]
    );
  }, [resetAll]);

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning.';
    if (hour < 17) return 'Good afternoon.';
    return 'Good evening.';
  })();

  type ListItem = Task | { type: 'separator'; key: string; label: string };

  const allItems: ListItem[] = [
    ...pendingTasks,
    ...(completedTasks.length > 0
      ? [{ type: 'separator' as const, key: 'sep-completed', label: `Completed (${completedTasks.length})` }]
      : []),
    ...completedTasks,
  ];

  const renderItem = ({
    item,
    index,
  }: {
    item: ListItem;
    index: number;
  }) => {
    if ('type' in item && item.type === 'separator') {
      return (
        <View style={styles.separator}>
          <Text style={styles.separatorText}>{item.label}</Text>
        </View>
      );
    }
    const task = item as Task;
    return (
      <TaskRow
        task={task}
        isNext={nextTask?.id === task.id}
        onToggle={handleToggle}
        onPress={handleTaskPress}
        onDelete={deleteTask}
        index={index}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.headline}>Let's build momentum.</Text>
          </View>
          {streak > 0 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={styles.streakCount}>{streak}</Text>
            </View>
          )}
          <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
            <Text style={styles.resetBtnText}>⟲</Text>
          </TouchableOpacity>
        </View>

        {carriedOverCount > 0 && (
          <View style={styles.carriedNotice}>
            <Text style={styles.carriedNoticeText}>
              ↻ {carriedOverCount} task{carriedOverCount > 1 ? 's' : ''} carried over from previous days
            </Text>
          </View>
        )}

        <FlatList
          data={allItems}
          keyExtractor={(item) =>
            'type' in item ? item.key : (item as Task).id
          }
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>✦</Text>
              <Text style={styles.emptyTitle}>Clear slate</Text>
              <Text style={styles.emptySubtitle}>
                Add a task below to start building momentum
              </Text>
            </View>
          }
        />

        <View style={styles.inputBar}>
          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder="Add a task..."
                placeholderTextColor={Colors.textTertiary}
                value={inputText}
                onChangeText={setInputText}
                onSubmitEditing={handleAddTask}
                returnKeyType="done"
                blurOnSubmit={false}
              />
              {showDuration && (
                <TextInput
                  style={styles.durationInput}
                  placeholder="min"
                  placeholderTextColor={Colors.textTertiary}
                  value={durationText}
                  onChangeText={setDurationText}
                  keyboardType="number-pad"
                  onSubmitEditing={handleAddTask}
                  returnKeyType="done"
                  maxLength={3}
                />
              )}
              <TouchableOpacity
                onPress={() => setShowDuration((v) => !v)}
                style={styles.timerToggle}
              >
                <Text
                  style={[
                    styles.timerIcon,
                    showDuration && styles.timerIconActive,
                  ]}
                >
                  ⏱
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[
                styles.addButton,
                !inputText.trim() && styles.addButtonDisabled,
              ]}
              onPress={handleAddTask}
              disabled={!inputText.trim()}
            >
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  greeting: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  headline: { ...Typography.displayMedium, color: Colors.textPrimary },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  streakEmoji: { fontSize: 16 },
  streakCount: { ...Typography.title, color: Colors.primaryDark },
  resetBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resetBtnText: { fontSize: 18, color: Colors.textSecondary },
  carriedNotice: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.xs,
    backgroundColor: '#FFE8D6',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  carriedNoticeText: {
    ...Typography.caption,
    color: '#B85C00',
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    flexGrow: 1,
  },
  separator: { paddingVertical: Spacing.sm, marginTop: Spacing.sm },
  separatorText: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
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
  inputBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.separator,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? Spacing.md : Spacing.sm,
    ...Shadows.strong,
  },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    paddingVertical: Spacing.sm,
  },
  durationInput: {
    width: 48,
    ...Typography.body,
    color: Colors.textPrimary,
    textAlign: 'center',
    borderLeftWidth: 1,
    borderLeftColor: Colors.border,
    paddingVertical: Spacing.sm,
    paddingHorizontal: 4,
    marginLeft: 4,
  },
  timerToggle: { paddingLeft: Spacing.sm },
  timerIcon: { fontSize: 18, opacity: 0.4 },
  timerIconActive: { opacity: 1 },
  addButton: {
    width: 48,
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDisabled: { backgroundColor: Colors.border },
  addButtonText: {
    fontSize: 26,
    color: Colors.white,
    lineHeight: 30,
    fontWeight: '300',
  },
});
