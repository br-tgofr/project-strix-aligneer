import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Modal,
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
import { CreateProductModal } from '../components/CreateProductModal';
import { KpiCard } from '../components/KpiCard';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { MovementsSection } from '../components/MovementsSection';
import { ProductsSection } from '../components/ProductsSection';
import { QuickActionsCard } from '../components/QuickActionsCard';
import { StockMovementLineChart } from '../components/StockMovementLineChart';
import { StockMovementModal } from '../components/StockMovementModal';
import { SuppliersSection } from '../components/SuppliersSection';
import { AuthUser } from '../services/authService';
import {
  getStockSummary,
  listProducts,
  MovementType,
  ProductItem,
  StockSummary,
} from '../services/productService';
import { AuroraBackground } from '../theme/AuroraBackground';
import { BentoCard } from '../theme/BentoCard';
import { PillTabs, PillTabOption } from '../theme/PillTabs';
import { themeTokens } from '../theme/tokens';

type NavTabKey = 'overview' | 'products' | 'movements' | 'suppliers';

interface DashboardScreenProps {
  user: AuthUser;
  token: string;
  onLogout: () => void;
}

const CATEGORY_COLORS = ['#2563EB', '#14B8A6', '#7C3AED', '#EC4899', '#F59E0B'];

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  user,
  token,
  onLogout,
}) => {
  const { t: tDash } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');
  const { width } = useWindowDimensions();

  const [activeTab, setActiveTab] = useState<NavTabKey>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [summary, setSummary] = useState<StockSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [movementModalState, setMovementModalState] = useState<{
    visible: boolean;
    type: MovementType;
    productId: string | null;
  }>({ visible: false, type: 'IN', productId: null });
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const isWide = width >= 960;

  const loadDashboardData = useCallback(async () => {
    try {
      const [productsData, summaryData] = await Promise.all([
        listProducts(token),
        getStockSummary(token),
      ]);
      setProducts(productsData);
      setSummary(summaryData);
    } catch {
      // Keep previous state if request fails transiently
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const term = searchQuery.trim().toLowerCase();
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.sku.toLowerCase().includes(term) ||
        item.category_id.toLowerCase().includes(term)
    );
  }, [products, searchQuery]);

  const lowStockProducts = useMemo(
    () => products.filter((item) => item.is_low_stock),
    [products]
  );

  const categorySlices: CategorySlice[] = useMemo(() => {
    if (products.length === 0) {
      return [{ name: '—', percentage: 100, color: '#CBD5E1' }];
    }
    const counts = new Map<string, number>();
    let totalUnits = 0;
    for (const item of products) {
      const qty = Math.max(item.current_quantity, 1);
      counts.set(item.category_id, (counts.get(item.category_id) ?? 0) + qty);
      totalUnits += qty;
    }
    return Array.from(counts.entries()).map(([name, qty], index) => ({
      name,
      percentage: Math.max(Math.round((qty / totalUnits) * 100), 1),
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    }));
  }, [products]);

  const navOptions: PillTabOption<NavTabKey>[] = [
    { key: 'overview', label: tCommon('nav.overview') },
    { key: 'products', label: tCommon('nav.products') },
    { key: 'movements', label: tCommon('nav.movements') },
    { key: 'suppliers', label: tCommon('nav.suppliers') },
  ];

  const handleOpenMovement = (type: MovementType, productId: string | null = null) => {
    setMovementModalState({ visible: true, type, productId });
  };

  const handleQuickAction = (action: 'inbound' | 'outbound' | 'newProduct') => {
    if (action === 'inbound') {
      handleOpenMovement('IN');
    } else if (action === 'outbound') {
      handleOpenMovement('OUT');
    } else {
      setIsProductModalOpen(true);
    }
  };

  const inventoryNumericValue = summary
    ? Number(summary.total_inventory_value)
    : 0;

  const formatCurrency = useCallback(
    (val: number) =>
      `R$ ${val.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    []
  );

  const formatTwoDigits = useCallback(
    (val: number) => String(Math.round(val)).padStart(2, '0'),
    []
  );

  const formatInteger = useCallback((val: number) => String(Math.round(val)), []);

  const lowStockCount = summary?.low_stock_count ?? lowStockProducts.length;
  const totalUnits = summary?.total_units_in_stock ?? 0;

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
                    onChangeText={(text) => {
                      setSearchQuery(text);
                      if (text.trim() && activeTab === 'overview') {
                        setActiveTab('products');
                      }
                    }}
                    placeholder={tCommon('actions.searchPlaceholder')}
                    placeholderTextColor={themeTokens.colors.textMuted}
                    style={styles.searchInput}
                  />
                </View>

                <Pressable
                  accessibilityLabel={tCommon('actions.notifications')}
                  onPress={() => setIsNotificationsOpen(true)}
                  style={styles.iconPill}
                >
                  <Text style={styles.bellText}>🔔</Text>
                  {lowStockCount > 0 ? <View style={styles.notificationDot} /> : null}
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

            {isLoading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#2563EB" />
              </View>
            ) : null}

            {/* Tab Content */}
            {activeTab === 'overview' ? (
              <>
                <View style={[styles.kpiGrid, !isWide && styles.stackColumn]}>
                  <KpiCard
                    title={tDash('kpis.totalValueTitle')}
                    value={formatCurrency(inventoryNumericValue)}
                    numericValue={inventoryNumericValue}
                    formatValue={formatCurrency}
                    subtitle={tDash('kpis.totalValueDelta')}
                    badgeText="+12,4%"
                    gradientColors={themeTokens.gradients.emeraldTeal}
                    sparklinePoints={[32, 38, 35, 48, 52, 64, 71]}
                    onPress={() => setActiveTab('products')}
                    delayMs={0}
                  />
                  <KpiCard
                    title={tDash('kpis.lowStockTitle')}
                    value={formatTwoDigits(lowStockCount)}
                    numericValue={lowStockCount}
                    formatValue={formatTwoDigits}
                    subtitle={tDash('kpis.lowStockSubtitle', { count: lowStockCount })}
                    badgeText={tDash('kpis.lowStockAction')}
                    gradientColors={themeTokens.gradients.purpleMagenta}
                    sparklinePoints={[5, 4, 6, 3, 4, 2, Math.max(lowStockCount, 1)]}
                    onPress={() => setIsNotificationsOpen(true)}
                    delayMs={70}
                  />
                  <KpiCard
                    title={tDash('kpis.totalItemsTitle')}
                    value={formatInteger(totalUnits)}
                    numericValue={totalUnits}
                    formatValue={formatInteger}
                    subtitle={tDash('kpis.totalItemsDelta')}
                    badgeText="+8,1%"
                    gradientColors={themeTokens.gradients.royalCyan}
                    sparklinePoints={[140, 165, 180, 195, 210, 222, Math.max(totalUnits, 1)]}
                    onPress={() => setActiveTab('movements')}
                    delayMs={140}
                  />
                </View>

                <View style={[styles.bentoGrid, !isWide && styles.stackColumn]}>
                  <CategoryDonutChart slices={categorySlices} />
                  <StockMovementLineChart />
                  <QuickActionsCard
                    lowStockCount={lowStockCount}
                    onActionPress={handleQuickAction}
                  />
                </View>
              </>
            ) : null}

            {activeTab === 'products' ? (
              <ProductsSection
                products={filteredProducts}
                onOpenNewProduct={() => setIsProductModalOpen(true)}
                onQuickMovement={(productId, type) => handleOpenMovement(type, productId)}
              />
            ) : null}

            {activeTab === 'movements' ? (
              <MovementsSection
                movements={summary?.recent_movements ?? []}
                products={products}
                searchQuery={searchQuery}
                onOpenMovementModal={(type) => handleOpenMovement(type)}
              />
            ) : null}

            {activeTab === 'suppliers' ? (
              <SuppliersSection searchQuery={searchQuery} />
            ) : null}
          </View>
        </ScrollView>

        {/* Modals */}
        <CreateProductModal
          visible={isProductModalOpen}
          token={token}
          onClose={() => setIsProductModalOpen(false)}
          onCreated={loadDashboardData}
        />

        <StockMovementModal
          visible={movementModalState.visible}
          movementType={movementModalState.type}
          products={products}
          initialProductId={movementModalState.productId}
          token={token}
          onClose={() =>
            setMovementModalState((prev) => ({ ...prev, visible: false }))
          }
          onRecorded={loadDashboardData}
        />

        <Modal
          visible={isNotificationsOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIsNotificationsOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <BentoCard padding={22} style={styles.alertModalCard}>
              <View style={styles.alertModalHeader}>
                <Text style={styles.alertModalTitle}>{tDash('notifications.title')}</Text>
                <Pressable onPress={() => setIsNotificationsOpen(false)}>
                  <Text style={styles.closeText}>✕</Text>
                </Pressable>
              </View>

              {lowStockProducts.length === 0 ? (
                <Text style={styles.emptyAlertText}>{tDash('notifications.empty')}</Text>
              ) : (
                <View style={styles.alertList}>
                  {lowStockProducts.map((item) => (
                    <View key={item.id} style={styles.alertItemRow}>
                      <View style={styles.alertItemInfo}>
                        <Text style={styles.alertItemName}>
                          {item.sku} — {item.name}
                        </Text>
                        <Text style={styles.alertItemSub}>
                          {tDash('notifications.currentVsMin', {
                            current: item.current_quantity,
                            min: item.min_stock_level,
                          })}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => {
                          setIsNotificationsOpen(false);
                          handleOpenMovement('IN', item.id);
                        }}
                        style={styles.restockPill}
                      >
                        <Text style={styles.restockText}>
                          {tDash('notifications.restockAction')}
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </BentoCard>
          </View>
        </Modal>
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
    outlineStyle: 'none',
  } as Record<string, unknown>,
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
  loadingBox: {
    paddingVertical: 12,
    alignItems: 'center',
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  alertModalCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    gap: 14,
  },
  alertModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  alertModalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
  },
  closeText: {
    fontSize: 16,
    fontWeight: '700',
    color: themeTokens.colors.textMuted,
  },
  emptyAlertText: {
    fontSize: 13,
    color: themeTokens.colors.textSecondary,
  },
  alertList: {
    gap: 10,
  },
  alertItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    borderRadius: 16,
    padding: 12,
    gap: 10,
  },
  alertItemInfo: {
    flex: 1,
    gap: 2,
  },
  alertItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
  alertItemSub: {
    fontSize: 12,
    color: '#BE185D',
    fontWeight: '600',
  },
  restockPill: {
    backgroundColor: themeTokens.colors.pillActiveBg,
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  restockText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
