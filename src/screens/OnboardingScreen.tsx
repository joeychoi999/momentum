import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    emoji: '✦',
    title: 'Build momentum,\none task at a time.',
    subtitle: 'Start small. Stay consistent.\nWatch progress compound.',
  },
  {
    emoji: '⚡',
    title: 'Zero friction.',
    subtitle: 'Add tasks in seconds.\nFocus mode keeps you on track.',
  },
  {
    emoji: '📈',
    title: 'See your streak grow.',
    subtitle:
      'Daily activity tracking keeps\nyou accountable and motivated.',
  },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
}) => {
  const [slide, setSlide] = useState(0);
  const current = SLIDES[slide];

  const finish = async () => {
    await AsyncStorage.setItem('momentum_onboarded', 'true');
    onComplete();
  };

  const handleNext = () => {
    if (slide < SLIDES.length - 1) {
      setSlide((s) => s + 1);
    } else {
      finish();
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Animated.View style={styles.container} entering={FadeIn.duration(400)}>
        <Animated.View
          key={slide}
          style={styles.slide}
          entering={FadeInUp.duration(400)}
        >
          <Text style={styles.emoji}>{current.emoji}</Text>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.subtitle}>{current.subtitle}</Text>
        </Animated.View>

        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === slide && styles.dotActive]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleNext}>
          <Text style={styles.btnText}>
            {slide < SLIDES.length - 1 ? 'Continue' : 'Get Started'}
          </Text>
        </TouchableOpacity>

        {slide < SLIDES.length - 1 && (
          <TouchableOpacity style={styles.skipBtn} onPress={finish}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  slide: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  emoji: { fontSize: 64, marginBottom: Spacing.xl, color: Colors.primary },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 40,
    marginBottom: Spacing.md,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  dotsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border },
  dotActive: { width: 24, backgroundColor: Colors.primary },
  btn: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  btnText: { ...Typography.title, color: Colors.white },
  skipBtn: { padding: Spacing.md },
  skipText: { ...Typography.body, color: Colors.textTertiary },
});
