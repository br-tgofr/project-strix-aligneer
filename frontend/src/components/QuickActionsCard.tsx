import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { BentoCard } from '../theme/BentoCard';
import { themeTokens } from '../theme/tokens';

interface QuickActionsCardProps {
  lowStockCount: number;
  onActionPress?: (action: 'inbound' | 'outbound' | 'newProduct') => void;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const QuickActionsCard: React.FC<QuickActionsCardProps> = ({
  lowStockCount,
  onActionPress,
}) => {
  const { t } = useTranslation('dashboard');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.025,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <BentoCard
      gradientColors={themeTokens.gradients.darkAssistant}
      style={styles.card}
      delayMs={240}
    >
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{t('quickActions.badge')}</Text>
      </View>

      <Text style={styles.title}>{t('quickActions.title')}</Text>
      <Text style={styles.description}>{t('quickActions.description')}</Text>

      <Animated.View style={[styles.alertBox, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={styles.alertText}>
          {t('quickActions.criticalAlert', { count: lowStockCount })}
        </Text>
      </Animated.View>

      <View style={styles.actionsList}>
        <Pressable
          onPress={() => onActionPress?.('inbound')}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.primaryBtnText}>+ {t('quickActions.registerInbound')}</Text>
        </Pressable>

        <Pressable
          onPress={() => onActionPress?.('outbound')}
          style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryBtnText}>− {t('quickActions.registerOutbound')}</Text>
        </Pressable>

        <Pressable
          onPress={() => onActionPress?.('newProduct')}
          style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryBtnText}>{t('quickActions.newProduct')}</Text>
        </Pressable>
      </View>
    </BentoCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 0.9,
    minWidth: 260,
    justifyContent: 'space-between',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(20, 184, 166, 0.22)',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 12,
  },
  badgeText: {
    color: '#5EEAD4',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  description: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  alertBox: {
    backgroundColor: 'rgba(236, 72, 153, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(236, 72, 153, 0.35)',
    borderRadius: 16,
    padding: 12,
    marginVertical: 14,
  },
  alertText: {
    color: '#FBCFE8',
    fontSize: 12,
    fontWeight: '600',
  },
  actionsList: {
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: '#14B8A6',
    borderRadius: 9999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#042F2E',
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 9999,
    paddingVertical: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  secondaryBtnText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
