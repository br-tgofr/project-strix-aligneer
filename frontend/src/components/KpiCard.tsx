import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { BentoCard } from '../theme/BentoCard';

interface KpiCardProps {
  title: string;
  value: string;
  numericValue?: number;
  formatValue?: (val: number) => string;
  subtitle: string;
  badgeText: string;
  gradientColors: readonly [string, string];
  sparklinePoints: number[];
  onPress?: () => void;
  delayMs?: number;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  numericValue,
  formatValue,
  subtitle,
  badgeText,
  gradientColors,
  sparklinePoints,
  onPress,
  delayMs = 0,
}) => {
  const [displayValue, setDisplayValue] = useState<string>(
    numericValue !== undefined && formatValue ? formatValue(0) : value
  );

  useEffect(() => {
    if (numericValue === undefined || !formatValue) {
      setDisplayValue(value);
      return;
    }

    const duration = 950;
    const startTime = Date.now();
    let frameId = 0;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = numericValue * eased;
      setDisplayValue(formatValue(current));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(formatValue(numericValue));
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numericValue, formatValue, value]);

  const width = 96;
  const height = 34;
  const maxVal = Math.max(...sparklinePoints, 1);
  const minVal = Math.min(...sparklinePoints, 0);
  const range = Math.max(maxVal - minVal, 1);

  const pathData = sparklinePoints
    .map((point, index) => {
      const x = (index / Math.max(sparklinePoints.length - 1, 1)) * width;
      const y = height - ((point - minVal) / range) * (height - 6) - 3;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <BentoCard
      gradientColors={gradientColors}
      style={styles.card}
      onPress={onPress}
      delayMs={delayMs}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
      </View>

      <Text style={styles.value}>{displayValue}</Text>

      <View style={styles.footerRow}>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <Svg width={width} height={height}>
          <Path
            d={pathData}
            fill="none"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    </BentoCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 240,
    justifyContent: 'space-between',
    minHeight: 156,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  value: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginVertical: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
});
