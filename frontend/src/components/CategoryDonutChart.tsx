import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { BentoCard } from '../theme/BentoCard';
import { themeTokens } from '../theme/tokens';

export interface CategorySlice {
  name: string;
  percentage: number;
  color: string;
}

interface CategoryDonutChartProps {
  slices: CategorySlice[];
  delayMs?: number;
}

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({
  slices,
  delayMs = 120,
}) => {
  const { t } = useTranslation('dashboard');
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const selectedSlice = slices.find((s) => s.name === selectedName) ?? null;

  let cumulativePercentage = 0;

  return (
    <BentoCard style={styles.card} delayMs={delayMs}>
      <Text style={styles.title}>{t('charts.categoryTitle')}</Text>
      <Text style={styles.subtitle}>{t('charts.categorySubtitle')}</Text>

      <View style={styles.chartRow}>
        <Pressable
          onPress={() => setSelectedName(null)}
          style={styles.svgWrapper}
        >
          <Svg width={size} height={size}>
            <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
              {slices.map((slice) => {
                const strokeDasharray = `${(slice.percentage / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((cumulativePercentage / 100) * circumference);
                cumulativePercentage += slice.percentage;

                const isSelected = selectedName === null || selectedName === slice.name;

                return (
                  <Circle
                    key={slice.name}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={slice.color}
                    strokeWidth={selectedName === slice.name ? strokeWidth + 3 : strokeWidth}
                    strokeOpacity={isSelected ? 1 : 0.25}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                );
              })}
            </G>
          </Svg>
          <View style={styles.centerLabel}>
            <Text style={styles.centerValue}>
              {selectedSlice ? `${selectedSlice.percentage}%` : '100%'}
            </Text>
            {selectedSlice ? (
              <Text style={styles.centerSub} numberOfLines={1}>
                {selectedSlice.name}
              </Text>
            ) : null}
          </View>
        </Pressable>

        <View style={styles.legendList}>
          {slices.map((slice) => {
            const isActive = selectedName === slice.name;
            return (
              <Pressable
                key={slice.name}
                onPress={() =>
                  setSelectedName((prev) => (prev === slice.name ? null : slice.name))
                }
                style={[styles.legendItem, isActive && styles.legendItemActive]}
              >
                <View style={[styles.dot, { backgroundColor: slice.color }]} />
                <Text
                  style={[styles.legendName, isActive && styles.legendNameActive]}
                  numberOfLines={1}
                >
                  {slice.name}
                </Text>
                <Text style={styles.legendPct}>{slice.percentage}%</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </BentoCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 280,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: themeTokens.colors.textMuted,
    marginTop: 2,
    marginBottom: 16,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    flexWrap: 'wrap',
  },
  svgWrapper: {
    position: 'relative',
    width: 148,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 84,
  },
  centerValue: {
    fontSize: 18,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
  },
  centerSub: {
    fontSize: 10,
    fontWeight: '600',
    color: themeTokens.colors.textSecondary,
    marginTop: 1,
  },
  legendList: {
    flex: 1,
    minWidth: 130,
    gap: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
  },
  legendItemActive: {
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: themeTokens.colors.textSecondary,
  },
  legendNameActive: {
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
  legendPct: {
    fontSize: 13,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
});
