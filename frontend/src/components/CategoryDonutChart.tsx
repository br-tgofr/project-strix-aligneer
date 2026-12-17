import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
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
}

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({ slices }) => {
  const { t } = useTranslation('dashboard');

  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercentage = 0;

  return (
    <BentoCard style={styles.card}>
      <Text style={styles.title}>{t('charts.categoryTitle')}</Text>
      <Text style={styles.subtitle}>{t('charts.categorySubtitle')}</Text>

      <View style={styles.chartRow}>
        <View style={styles.svgWrapper}>
          <Svg width={size} height={size}>
            <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
              {slices.map((slice) => {
                const strokeDasharray = `${(slice.percentage / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((cumulativePercentage / 100) * circumference);
                cumulativePercentage += slice.percentage;

                return (
                  <Circle
                    key={slice.name}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={slice.color}
                    strokeWidth={strokeWidth}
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
            <Text style={styles.centerValue}>100%</Text>
          </View>
        </View>

        <View style={styles.legendList}>
          {slices.map((slice) => (
            <View key={slice.name} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: slice.color }]} />
              <Text style={styles.legendName} numberOfLines={1}>
                {slice.name}
              </Text>
              <Text style={styles.legendPct}>{slice.percentage}%</Text>
            </View>
          ))}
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
  },
  centerValue: {
    fontSize: 18,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
  },
  legendList: {
    flex: 1,
    minWidth: 130,
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  legendPct: {
    fontSize: 13,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
});
