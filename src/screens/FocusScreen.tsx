import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeInUp,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useMomentumStore } from '../store/useMomentumStore';
import { RootStackParamList } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../utils/theme';
import { formatTimer } from '../utils/dates';

type FocusRouteProp = RouteProp<RootStackParamList, 'Focus'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

const DEFAULT_MINUTES = 25;

export const FocusScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<FocusRouteProp>();
  const { taskId } = route.params;

  const { getTaskById, completeTask } = useMomentumStore();
  const task = getTaskById(taskId);

  const totalSeconds = (task?.duration ?? DEFAULT_MINUTES) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scaleAnim = useSharedValue(1);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            setFinished(true);
            try {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (_) {}
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const handleStart = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    setRunning(true);
    scaleAnim.value = withSpring(0.97, { damping: 12 }, () => {
      scaleAnim.value = withSpring(1, { damping: 10 });
    });
  };

  const handlePause = () => {
    setRunning(false);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
  };

  const handleComplete = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    completeTask(taskId);
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (_) {}
    navigation.goBack();
  }, [taskId, completeTask, navigation]);

  const handleSkip = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    navigation.goBack();
  };

  const timerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const pct = 1 - secondsLeft / totalSeconds;

  if (!task) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.errorText}>Task not found</Text>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Animated.View style={styles.container} entering={FadeIn.duration(300)}>
        <TouchableOpacity style={styles.closeBtn} onPress={handleSkip}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>

        <Animated.View entering={FadeInUp.delay(100).duration(400)}>
          <Text style={styles.focusLabel}>FOCUSING ON</Text>
          <Text style={styles.taskTitle} numberOfLines={3}>
            {task.title}
          </Text>
        </Animated.View>

        <Animated.View
          style={[styles.timerContainer, timerStyle]}
          entering={FadeInUp.delay(200).duration(400)}
        >
          <View style={styles.timerRing}>
            <View style={styles.timerTextContainer}>
              <Text style={styles.timerText}>{formatTimer(secondsLeft)}</Text>
              <Text style={styles.timerSubtext}>
                {finished ? 'Time is up!' : running ? 'in focus' : 'ready'}
              </Text>
            </View>
          </View>
          {pct > 0 && (
            <Text style={styles.pctText}>{Math.round(pct * 100)}% complete</Text>
          )}
        </Animated.View>

        <Animated.View
          style={styles.controls}
          entering={FadeInUp.delay(300).duration(400)}
        >
          {finished ? (
            <TouchableOpacity style={styles.completeBtn} onPress={handleComplete}>
              <Text style={styles.completeBtnText}>✓ Mark Complete</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.startBtn, running && styles.pauseBtn]}
                onPress={running ? handlePause : handleStart}
              >
                <Text style={styles.startBtnText}>
                  {running
                    ? '⏸  Pause'
                    : secondsLeft < totalSeconds
                    ? '▶  Resume'
                    : '▶  Start'}
                </Text>
              </TouchableOpacity>
              <View style={styles.secondaryRow}>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={handleComplete}
                >
                  <Text style={styles.secondaryBtnText}>✓ Mark Complete</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={handleSkip}
                >
                  <Text style={styles.secondaryBtnText}>Skip</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Animated.View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    alignItems: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  closeBtnText: { fontSize: 14, color: Colors.textSecondary },
  focusLabel: {
    ...Typography.captionMedium,
    color: Colors.textTertiary,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  taskTitle: {
    ...Typography.displayMedium,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 32,
  },
  timerContainer: { marginVertical: Spacing.xl, alignItems: 'center' },
  timerRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 12,
    borderColor: Colors.heatmap0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerTextContainer: { alignItems: 'center' },
  timerText: {
    fontSize: 48,
    fontWeight: '200',
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  timerSubtext: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  pctText: {
    ...Typography.caption,
    color: Colors.primary,
    marginTop: Spacing.sm,
    fontWeight: '600',
  },
  controls: { width: '100%', alignItems: 'center', gap: Spacing.md },
  startBtn: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  pauseBtn: { backgroundColor: Colors.textSecondary },
  startBtnText: { ...Typography.title, color: Colors.white },
  completeBtn: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  completeBtnText: { ...Typography.title, color: Colors.white },
  secondaryRow: { flexDirection: 'row', gap: Spacing.sm, width: '100%' },
  secondaryBtn: {
    flex: 1,
    height: 48,
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryBtnText: { ...Typography.bodyMedium, color: Colors.textSecondary },
  backBtn: { padding: Spacing.md },
  backBtnText: { ...Typography.body, color: Colors.primary },
});
