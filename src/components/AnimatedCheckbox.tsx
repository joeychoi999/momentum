import React, { useEffect } from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import { Colors } from '../utils/theme';

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  size?: number;
}

export const AnimatedCheckbox: React.FC<CheckboxProps> = ({
  checked,
  onToggle,
  size = 24,
}) => {
  const progress = useSharedValue(checked ? 1 : 0);
  const scale = useSharedValue(1);

  useEffect(() => {
    progress.value = withTiming(checked ? 1 : 0, {
      duration: 250,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
    if (checked) {
      scale.value = withSpring(1.2, { damping: 10, stiffness: 300 }, () => {
        scale.value = withSpring(1, { damping: 12, stiffness: 300 });
      });
    }
  }, [checked]);

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['#FFFFFF', Colors.primary]
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [Colors.border, Colors.primary]
    ),
    transform: [{ scale: scale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: progress.value }],
  }));

  return (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.7}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Animated.View
        style={[
          styles.checkbox,
          { width: size, height: size, borderRadius: size / 2 },
          containerStyle,
        ]}
      >
        <Animated.View style={[styles.checkmark, checkStyle]}>
          <View style={styles.checkLeft} />
          <View style={styles.checkRight} />
        </Animated.View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  checkbox: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkLeft: {
    position: 'absolute',
    width: 2.5,
    height: 6,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    bottom: 0,
    left: 1,
    transform: [{ rotate: '-45deg' }],
  },
  checkRight: {
    position: 'absolute',
    width: 2.5,
    height: 9,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    bottom: 0,
    right: 0,
    transform: [{ rotate: '40deg' }],
  },
});
