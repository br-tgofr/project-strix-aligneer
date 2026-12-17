import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { BentoCard } from '../theme/BentoCard';
import { PillTabs, PillTabOption } from '../theme/PillTabs';
import { themeTokens } from '../theme/tokens';

type PeriodKey = 'week' | 'month' | 'year';

const SERIES_BY_PERIOD: Record<
  PeriodKey,
  { labels: string[]; inbound: number[]; outbound: number[] }
> = {
  week: {
    labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    inbound: [32, 48, 40, 65, 58, 72],
    outbound: [24, 30, 36, 44, 52, 48],
  },
  month: {
    labels: ['S1', 'S2', 'S3', 'S4'],
    inbound: [120, 155, 140, 190],
    outbound: [95, 118, 132, 148],
  },
  year: {
    labels: ['Jan', 'Mar', 'Mai', 'Jul', 'Set', 'Nov'],
    inbound: [420, 510, 480, 620, 590, 710],
    outbound: [360, 430, 450, 510, 540, 600],
  },
};

function buildPath(points: number[], width: number, height: number, maxVal: number): string {
  return points
    .map((value, idx) => {
      const x = 12 + (idx / Math.max(points.length - 1, 1)) * (width - 24);
      const y = height - 14 - (value / Math.max(maxVal, 1)) * (height - 28);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export const StockMovementLineChart: React.FC = () => {
  const { t } = useTranslation('dashboard');
  const [period, setPeriod] = useState<PeriodKey>('month');

  const periodOptions: PillTabOption<PeriodKey>[] = [
    { key: 'week', label: t('charts.periods.week') },
    { key: 'month', label: t('charts.periods.month') },
    { key: 'year', label: t('charts.periods.year') },
  ];

  const activeSeries = SERIES_BY_PERIOD[period];
  const maxVal = Math.max(...activeSeries.inbound, ...activeSeries.outbound, 1);
  const svgWidth = 340;
  const svgHeight = 150;

  const inboundPath = buildPath(activeSeries.inbound, svgWidth, svgHeight, maxVal);
  const outboundPath = buildPath(activeSeries.outbound, svgWidth, svgHeight, maxVal);

  return (
    <BentoCard style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{t('charts.movementsTitle')}</Text>
          <Text style={styles.subtitle}>{t('charts.movementsSubtitle')}</Text>
        </View>
        <PillTabs
          options={periodOptions}
          activeKey={period}
          onSelect={setPeriod}
          compact
        />
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.legendText}>{t('charts.inboundLegend')}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#7C3AED' }]} />
          <Text style={styles.legendText}>{t('charts.outboundLegend')}</Text>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <Svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
          {[0.25, 0.5, 0.75].map((ratio) => (
            <Line
              key={ratio}
              x1={10}
              y1={svgHeight * ratio}
              x2={svgWidth - 10}
              y2={svgHeight * ratio}
              stroke="#E2E8F0"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
          ))}
          <Path
            d={inboundPath}
            fill="none"
            stroke="#10B981"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d={outboundPath}
            fill="none"
            stroke="#7C3AED"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {activeSeries.inbound.map((val, idx) => {
            const x = 12 + (idx / Math.max(activeSeries.inbound.length - 1, 1)) * (svgWidth - 24);
            const y = svgHeight - 14 - (val / maxVal) * (svgHeight - 28);
            return <Circle key={`in-${idx}`} cx={x} cy={y} r={4} fill="#10B981" />;
          })}
          {activeSeries.outbound.map((val, idx) => {
            const x = 12 + (idx / Math.max(activeSeries.outbound.length - 1, 1)) * (svgWidth - 24);
            const y = svgHeight - 14 - (val / maxVal) * (svgHeight - 28);
            return <Circle key={`out-${idx}`} cx={x} cy={y} r={4} fill="#7C3AED" />;
          })}
        </Svg>
        <View style={styles.xAxisRow}>
          {activeSeries.labels.map((label) => (
            <Text key={label} style={styles.xAxisLabel}>
              {label}
            </Text>
          ))}
        </View>
      </View>
    </BentoCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1.4,
    minWidth: 300,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    flexWrap: 'wrap',
  },
  titleBlock: {
    flex: 1,
    minWidth: 160,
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
  },
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: themeTokens.colors.textSecondary,
  },
  chartContainer: {
    marginTop: 4,
  },
  xAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 4,
  },
  xAxisLabel: {
    fontSize: 11,
    color: themeTokens.colors.textMuted,
    fontWeight: '500',
  },
});
