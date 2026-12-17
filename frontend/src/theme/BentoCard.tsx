import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { themeTokens } from './tokens';

interface BentoCardProps {
  children: React.ReactNode;
  gradientColors?: readonly [string, string];
  style?: StyleProp<ViewStyle>;
  padding?: number;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  gradientColors,
  style,
  padding = themeTokens.spacing.lg,
}) => {
  if (gradientColors) {
    return (
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.base, styles.gradientCard, { padding }, style]}
      >
        {children}
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.base, styles.glassCard, { padding }, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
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
