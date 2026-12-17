import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { themeTokens } from './tokens';

interface BentoCardProps {
  children: React.ReactNode;
  gradientColors?: readonly [string, string];
  style?: StyleProp<ViewStyle>;
  padding?: number;
  onPress?: () => void;
  hoverable?: boolean;
  delayMs?: number;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  gradientColors,
  style,
  padding = themeTokens.spacing.lg,
  onPress,
  hoverable = true,
  delayMs = 0,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  const hoverScale = useRef(new Animated.Value(1)).current;
  const hoverLift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        delay: delayMs,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay: delayMs,
        tension: 65,
        friction: 10,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [delayMs, fadeAnim, translateY]);

  const animateHover = (isHovered: boolean) => {
    if (!hoverable) return;
    Animated.parallel([
      Animated.spring(hoverScale, {
        toValue: isHovered ? 1.015 : 1,
        useNativeDriver: USE_NATIVE_DRIVER,
        tension: 120,
        friction: 10,
      }),
      Animated.spring(hoverLift, {
        toValue: isHovered ? -4 : 0,
        useNativeDriver: USE_NATIVE_DRIVER,
        tension: 120,
        friction: 10,
      }),
    ]).start();
  };

  const handlePressIn = () => {
    if (!onPress) return;
    Animated.spring(hoverScale, {
      toValue: 0.975,
      useNativeDriver: USE_NATIVE_DRIVER,
      tension: 140,
      friction: 10,
    }).start();
  };

  const handlePressOut = () => {
    if (!onPress) return;
    Animated.spring(hoverScale, {
      toValue: 1,
      useNativeDriver: USE_NATIVE_DRIVER,
      tension: 140,
      friction: 10,
    }).start();
  };

  const animatedStyle = {
    opacity: fadeAnim,
    transform: [
      { translateY: Animated.add(translateY, hoverLift) },
      { scale: hoverScale },
    ],
  };

  const innerContent = gradientColors ? (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.base, styles.gradientCard, { padding }]}
    >
      {children}
    </LinearGradient>
  ) : (
    <View style={[styles.base, styles.glassCard, { padding }]}>{children}</View>
  );

  if (onPress || hoverable) {
    return (
      <Animated.View style={[styles.wrapper, animatedStyle, style]}>
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onHoverIn={() => animateHover(true)}
          onHoverOut={() => animateHover(false)}
          style={styles.pressable}
        >
          {innerContent}
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.wrapper, animatedStyle, style]}>
      {innerContent}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexShrink: 1,
  },
  pressable: {
    flex: 1,
  },
  base: {
    flex: 1,
    borderRadius: themeTokens.radii.bento,
    ...themeTokens.shadows.bento,
  },
  glassCard: {
    backgroundColor: themeTokens.colors.glassSurface,
    borderWidth: 1,
    borderColor: themeTokens.colors.glassBorder,
  },
  gradientCard: {
    borderWidth: 0,
  },
});
