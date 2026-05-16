import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useMomentumStore } from '../store/useMomentumStore';
import { Heatmap } from '../components/Heatmap';
import { RootStackParamList } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../utils/theme';
import { getTodayString } from '../utils/dates';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const StatCard: React.FC<{
  value: string | number;
  label: string;
  accent?: boolean;
  delay?: number;
}> = ({ value, label, accent, delay = 0 }) => (
  <Animated.View
    style={[styles.statCard, accent && styles.statCardAccent]}
    entering={FadeInUp.delay(delay).duration(400)}
  >
    <Text style={[styles.statValue, accent && styles.statValueAccent]}>
      {value}
    </Text>
    <Text style={[styles.statLabel, accent && styles.statLabelAccent]}>
      {label}
    </Text>
  </Animated.View>
);

export const ProgressScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { dayStats, tasks, getCurrentStreak, getLongestStreak } =
    useMomentumStore();

  const streak = getCurrentStreak();
  const longest = getLongestStreak();
  const today = getTodayString();

  const todayCount =
    dayStats.find((d) => d.date === today)?.tasksCompletedCount ?? 0;
  const totalCompleted = tasks.filter((t) => t.completed).length;

  const totalDaysActive = useMemo(
    () => dayStats.filter((d) => d.tasksCompletedCount > 0).length,
    [dayStats]
  );

  const weeklyAvg = useMemo(() => {
    const recent = dayStats
      .slice(-7)
      .reduce((acc, d) => acc + d.tasksCompletedCount, 0);
    return (recent / 7).toFixed(1);
  }, [dayStats]);

  const motivationText = () => {
    if (totalCompleted === 0)
      return 'Complete your first task to start tracking. ✦';
    if (streak === 0) return 'Complete a task today to start a new streak! 💪';
    if (streak < 3)
      return `${3 - streak} more day${
        3 - streak > 1 ? 's' : ''
      } to hit a 3-day streak.`;
    if (streak < 7)
      return `${7 - streak} more day${
        7 - streak > 1 ? 's' : ''
      } for a full week streak. You've got this!`;
    return `${streak} days strong. Incredible consistency.`;
  };

  const handleDayPress = (date: string) => {
    navigation.navigate('DayHistory', { date });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(400)}>
          <Text style={styles.screenTitle}>Your Progress</Text>
          <Text style={styles.screenSubtitle}>Keep the momentum going.</Text>
        </Animated.View>

        {streak > 0 && (
          <Animated.View
            style={styles.streakHero}
            entering={FadeInUp.delay(100).duration(400)}
          >
            <Text style={styles.streakFire}>🔥</Text>
            <View style={styles.streakTextGroup}>
              <Text style={styles.streakNumber}>{streak}</Text>
              <Text style={styles.streakLabel}>day streak</Text>
            </View>
            <Text style={styles.streakMotivation}>
              {streak >= 7
                ? "You're on fire!"
                : streak >= 3
                ? 'Keep it up!'
                : 'Great start!'}
            </Text>
          </Animated.View>
        )}

        <View style={styles.statsGrid}>
          <StatCard value={todayCount} label="Today" accent delay={150} />
          <StatCard value={longest} label="Best Streak" delay={200} />
          <StatCard value={totalCompleted} label="All Time" delay={250} />
          <StatCard value={totalDaysActive} label="Days Active" delay={300} />
        </View>

        <Animated.View
          style={styles.heatmapCard}
          entering={FadeInUp.delay(350).duration(400)}
        >
          <View style={styles.heatmapHeader}>
            <Text style={styles.sectionTitle}>Activity</Text>
            <Text style={styles.sectionSubtitle}>Tap a day to see details</Text>
          </View>
          <Heatmap dayStats={dayStats} onDayPress={handleDayPress} />
        </Animated.View>

        <Animated.View
          style={styles.summaryCard}
          entering={FadeInUp.delay(400).duration(400)}
        >
          <Text style={styles.sectionTitle}>7-day average</Text>
          <Text style={styles.bigNumber}>{weeklyAvg}</Text>
          <Text style={styles.bigNumberLabel}>tasks per day</Text>
        </Animated.View>

        <Animated.View
          style={styles.motivationCard}
          entering={FadeInUp.delay(450).duration(400)}
        >
          <Text style={styles.motivationText}>{motivationText()}</Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  screenTitle: { ...Typography.displayMedium, color: Colors.textPrimary },
  screenSubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  streakHero: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  streakFire: { fontSize: 40 },
  streakTextGroup: { flex: 1 },
  streakNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -1,
  },
  streakLabel: {
    ...Typography.body,
    color: 'rgba(255,255,255,0.7)',
    marginTop: -2,
  },
  streakMotivation: {
    ...Typography.captionMedium,
    color: 'rgba(255,255,255,0.9)',
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.card,
  },
  statCardAccent: { backgroundColor: Colors.primaryLight },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  statValueAccent: { color: Colors.primaryDark },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statLabelAccent: { color: Colors.primary },
  heatmapCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  heatmapHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitle: { ...Typography.title, color: Colors.textPrimary },
  sectionSubtitle: { ...Typography.caption, color: Colors.textTertiary },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  bigNumber: {
    fontSize: 40,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: -1,
    marginTop: Spacing.xs,
  },
  bigNumberLabel: { ...Typography.caption, color: Colors.textSecondary },
  motivationCard: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  motivationText: {
    ...Typography.bodyMedium,
    color: Colors.primaryDark,
    lineHeight: 24,
  },
});
