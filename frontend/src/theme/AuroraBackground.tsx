import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { themeTokens } from './tokens';

interface AuroraBackgroundProps {
  children: React.ReactNode;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const AuroraBackground: React.FC<AuroraBackgroundProps> = ({ children }) => {
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;
  const orb3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createFloatLoop = (anim: Animated.Value, duration: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );

    const loop1 = createFloatLoop(orb1, 6000);
    const loop2 = createFloatLoop(orb2, 7500);
    const loop3 = createFloatLoop(orb3, 8500);

    loop1.start();
    loop2.start();
    loop3.start();

    return () => {
      loop1.stop();
      loop2.stop();
      loop3.stop();
    };
  }, [orb1, orb2, orb3]);

  const orb1Transform = {
    transform: [
      {
        translateX: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 36] }),
      },
      {
        translateY: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 28] }),
      },
      {
        scale: orb1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }),
      },
    ],
  };

  const orb2Transform = {
    transform: [
      {
        translateX: orb2.interpolate({ inputRange: [0, 1], outputRange: [0, -32] }),
      },
      {
        translateY: orb2.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }),
      },
      {
        scale: orb2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }),
      },
    ],
  };

  const orb3Transform = {
    transform: [
      {
        translateY: orb3.interpolate({ inputRange: [0, 1], outputRange: [0, -26] }),
      },
      {
        scale: orb3.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }),
      },
    ],
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.orb, styles.topLeftOrb, orb1Transform]} pointerEvents="none">
        <LinearGradient
          colors={[themeTokens.colors.auroraMint, 'rgba(245, 247, 251, 0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.7 }}
          style={styles.fill}
        />
      </Animated.View>

      <Animated.View style={[styles.orb, styles.topRightOrb, orb2Transform]} pointerEvents="none">
        <LinearGradient
          colors={[themeTokens.colors.auroraLilac, 'rgba(245, 247, 251, 0)']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.2, y: 0.8 }}
          style={styles.fill}
        />
      </Animated.View>

      <Animated.View style={[styles.orb, styles.bottomOrb, orb3Transform]} pointerEvents="none">
        <LinearGradient
          colors={[themeTokens.colors.auroraBlue, 'rgba(245, 247, 251, 0)']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0.1 }}
          style={styles.fill}
        />
      </Animated.View>

      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeTokens.colors.background,
    position: 'relative',
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
    borderRadius: 9999,
  },
  topLeftOrb: {
    top: -120,
    left: -100,
    width: 440,
    height: 440,
  },
  topRightOrb: {
    top: -90,
    right: -120,
    width: 460,
    height: 460,
  },
  bottomOrb: {
    bottom: -140,
    left: '20%',
    width: 580,
    height: 380,
  },
  content: {
    flex: 1,
  },
});
