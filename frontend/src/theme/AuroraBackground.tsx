import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { themeTokens } from './tokens';

interface AuroraBackgroundProps {
  children: React.ReactNode;
}

export const AuroraBackground: React.FC<AuroraBackgroundProps> = ({ children }) => {
  return (
    <View style={styles.container}>
      {/* Soft pastel aurora glows on edges */}
      <LinearGradient
        colors={[themeTokens.colors.auroraMint, 'rgba(245, 247, 251, 0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 0.7 }}
        style={[styles.orb, styles.topLeftOrb]}
        pointerEvents="none"
      />
      <LinearGradient
        colors={[themeTokens.colors.auroraLilac, 'rgba(245, 247, 251, 0)']}
        start={{ x: 1, y: 0 }}
        end={{ x: 0.2, y: 0.8 }}
        style={[styles.orb, styles.topRightOrb]}
        pointerEvents="none"
      />
      <LinearGradient
        colors={[themeTokens.colors.auroraBlue, 'rgba(245, 247, 251, 0)']}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0.1 }}
        style={[styles.orb, styles.bottomOrb]}
        pointerEvents="none"
      />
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
  },
  topLeftOrb: {
    top: -120,
    left: -100,
    width: 420,
    height: 420,
  },
  topRightOrb: {
    top: -90,
    right: -120,
    width: 440,
    height: 440,
  },
  bottomOrb: {
    bottom: -140,
    left: '20%',
    width: 560,
    height: 360,
  },
  content: {
    flex: 1,
  },
});
