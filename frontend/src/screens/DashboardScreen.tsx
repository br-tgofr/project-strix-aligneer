import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  CategoryDonutChart,
  CategorySlice,
} from '../components/CategoryDonutChart';
import { KpiCard } from '../components/KpiCard';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { QuickActionsCard } from '../components/QuickActionsCard';
import { StockMovementLineChart } from '../components/StockMovementLineChart';
import { AuthUser } from '../services/authService';
import { AuroraBackground } from '../theme/AuroraBackground';
import { PillTabs, PillTabOption } from '../theme/PillTabs';
import { themeTokens } from '../theme/tokens';

type NavTabKey = 'overview' | 'products' | 'movements' | 'suppliers';

interface DashboardScreenProps {
  user: AuthUser;
  onLogout: () => void;
}

const CATEGORY_SLICES: CategorySlice[] = [
  { name: 'Eletrônicos', percentage: 42, color: '#2563EB' },
  { name: 'Periféricos', percentage: 26, color: '#14B8A6' },
  { name: 'Acessórios', percentage: 20, color: '#7C3AED' },
  { name: 'Mobiliário', percentage: 12, color: '#EC4899' },
];

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  user,
  onLogout,
}) => {
  const { t: tDash } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');
  const { width } = useWindowDimensions();

  const [activeTab, setActiveTab] = useState<NavTabKey>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const isWide = width >= 960;

  const navOptions: PillTabOption<NavTabKey>[] = [
    { key: 'overview', label: tCommon('nav.overview') },
    { key: 'products', label: tCommon('nav.products') },
    { key: 'movements', label: tCommon('nav.movements') },
    { key: 'suppliers', label: tCommon('nav.suppliers') },
  ];

  return (
    <AuroraBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.pageContainer}>
            {/* Header */}
            <View style={styles.headerRow}>
              <View style={styles.greetingBlock}>
                <Text style={styles.greeting}>
                  {tDash('greeting', { name: user.full_name })}
                </Text>
                <Text style={styles.greetingSubtitle}>
                  {tDash('greetingSubtitle')}
                </Text>
              </View>

              <View style={styles.headerControls}>
                <View style={styles.searchPill}>
                  <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder={tCommon('actions.searchPlaceholder')}
                    placeholderTextColor={themeTokens.colors.textMuted}
                    style={styles.searchInput}
                  />
                </View>

                <Pressable
                  accessibilityLabel={tCommon('actions.notifications')}
                  style={styles.iconPill}
                >
                  <Text style={styles.bellText}>🔔</Text>
                  <View style={styles.notificationDot} />
                </Pressable>

                <LanguageSwitcher />

                <Pressable onPress={onLogout} style={styles.logoutPill}>
                  <Text style={styles.logoutText}>{tCommon('actions.logout')}</Text>
                </Pressable>
              </View>
            </View>

            {/* Pill Navigation */}
            <View style={styles.navWrapper}>
              <PillTabs
                options={navOptions}
                activeKey={activeTab}
                onSelect={setActiveTab}
              />
            </View>

            {/* Top 3 Vibrant Gradient KPI Cards */}
            <View style={[styles.kpiGrid, !isWide && styles.stackColumn]}>
              <KpiCard
                title={tDash('kpis.totalValueTitle')}
                value="R$ 184.520"
                subtitle={tDash('kpis.totalValueDelta')}
                badgeText="+12,4%"
                gradientColors={themeTokens.gradients.emeraldTeal}
                sparklinePoints={[32, 38, 35, 48, 52, 64, 71]}
              />
              <KpiCard
                title={tDash('kpis.lowStockTitle')}
                value="02"
                subtitle={tDash('kpis.lowStockSubtitle', { count: 2 })}
                badgeText={tDash('kpis.lowStockAction')}
                gradientColors={themeTokens.gradients.purpleMagenta}
                sparklinePoints={[5, 4, 6, 3, 4, 2, 2]}
              />
              <KpiCard
                title={tDash('kpis.totalItemsTitle')}
                value="234"
                subtitle={tDash('kpis.totalItemsDelta')}
                badgeText="+8,1%"
                gradientColors={themeTokens.gradients.royalCyan}
                sparklinePoints={[140, 165, 180, 195, 210, 222, 234]}
              />
            </View>

            {/* Lower Bento Box Area */}
            <View style={[styles.bentoGrid, !isWide && styles.stackColumn]}>
              <CategoryDonutChart slices={CATEGORY_SLICES} />
              <StockMovementLineChart />
              <QuickActionsCard lowStockCount={2} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </AuroraBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  pageContainer: {
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    gap: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 14,
  },
  greetingBlock: {
    flex: 1,
    minWidth: 220,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
    letterSpacing: -0.5,
  },
  greetingSubtitle: {
    fontSize: 13,
    color: themeTokens.colors.textSecondary,
    marginTop: 3,
  },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  searchPill: {
    backgroundColor: themeTokens.colors.pillInactiveBg,
    borderRadius: themeTokens.radii.pill,
    borderWidth: 1,
    borderColor: themeTokens.colors.glassBorder,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minWidth: 210,
  },
  searchInput: {
    fontSize: 13,
    color: themeTokens.colors.textPrimary,
    padding: 0,
  },
  iconPill: {
    position: 'relative',
    backgroundColor: themeTokens.colors.pillInactiveBg,
    borderRadius: themeTokens.radii.pill,
    borderWidth: 1,
    borderColor: themeTokens.colors.glassBorder,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellText: {
    fontSize: 15,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EC4899',
  },
  logoutPill: {
    backgroundColor: themeTokens.colors.pillInactiveBg,
    borderRadius: themeTokens.radii.pill,
    borderWidth: 1,
    borderColor: themeTokens.colors.glassBorder,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
  navWrapper: {
    marginTop: 2,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  bentoGrid: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'stretch',
  },
  stackColumn: {
    flexDirection: 'column',
  },
});
