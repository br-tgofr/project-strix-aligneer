import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MovementType, ProductItem } from '../services/productService';
import { BentoCard } from '../theme/BentoCard';
import { themeTokens } from '../theme/tokens';

interface ProductsSectionProps {
  products: ProductItem[];
  onOpenNewProduct: () => void;
  onQuickMovement: (productId: string, type: MovementType) => void;
}

export const ProductsSection: React.FC<ProductsSectionProps> = ({
  products,
  onOpenNewProduct,
  onQuickMovement,
}) => {
  const { t } = useTranslation('products');

  return (
    <BentoCard hoverable={false} style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{t('title')}</Text>
          <Text style={styles.subtitle}>{t('subtitle', { count: products.length })}</Text>
        </View>
        <Pressable
          onPress={onOpenNewProduct}
          style={({ pressed }) => [styles.newBtn, pressed && styles.pressed]}
        >
          <Text style={styles.newBtnText}>{t('newProductButton')}</Text>
        </Pressable>
      </View>

      {products.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>{t('empty')}</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {products.map((item, idx) => (
            <BentoCard
              key={item.id}
              padding={16}
              delayMs={Math.min(idx * 40, 240)}
              style={styles.productCard}
            >
              <View style={styles.cardTop}>
                <View style={styles.skuPill}>
                  <Text style={styles.skuText}>{item.sku}</Text>
                </View>
                <View
                  style={[
                    styles.statusPill,
                    item.is_low_stock ? styles.statusLow : styles.statusHealthy,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      item.is_low_stock ? styles.statusLowText : styles.statusHealthyText,
                    ]}
                  >
                    {item.is_low_stock ? t('statusLow') : t('statusHealthy')}
                  </Text>
                </View>
              </View>

              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.categoryText}>{item.category_id}</Text>

              <View style={styles.metricsRow}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>{t('currentQuantity')}</Text>
                  <Text style={styles.metricValue}>
                    {item.current_quantity} {item.unit_of_measure}
                  </Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>{t('minStockLevel')}</Text>
                  <Text style={styles.metricValue}>{item.min_stock_level}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>{t('salePrice')}</Text>
                  <Text style={styles.metricValue}>R$ {item.sale_price}</Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                <Pressable
                  onPress={() => onQuickMovement(item.id, 'IN')}
                  style={({ pressed }) => [styles.inboundBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.inboundText}>{t('quickInbound')}</Text>
                </Pressable>
                <Pressable
                  onPress={() => onQuickMovement(item.id, 'OUT')}
                  style={({ pressed }) => [styles.outboundBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.outboundText}>{t('quickOutbound')}</Text>
                </Pressable>
              </View>
            </BentoCard>
          ))}
        </View>
      )}
    </BentoCard>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: themeTokens.colors.textMuted,
    marginTop: 2,
  },
  newBtn: {
    backgroundColor: themeTokens.colors.pillActiveBg,
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  newBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyBox: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: themeTokens.colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  productCard: {
    flexGrow: 1,
    flexBasis: 270,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skuPill: {
    backgroundColor: '#F1F5F9',
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  skuText: {
    fontSize: 11,
    fontWeight: '700',
    color: themeTokens.colors.textSecondary,
  },
  statusPill: {
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusLow: {
    backgroundColor: 'rgba(236, 72, 153, 0.14)',
  },
  statusHealthy: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusLowText: {
    color: '#BE185D',
  },
  statusHealthyText: {
    color: '#047857',
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
    marginTop: 10,
  },
  categoryText: {
    fontSize: 12,
    color: themeTokens.colors.textMuted,
    marginTop: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  metric: {
    gap: 2,
  },
  metricLabel: {
    fontSize: 10,
    color: themeTokens.colors.textMuted,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  inboundBtn: {
    flex: 1,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderRadius: themeTokens.radii.pill,
    paddingVertical: 8,
    alignItems: 'center',
  },
  inboundText: {
    color: '#047857',
    fontSize: 12,
    fontWeight: '700',
  },
  outboundBtn: {
    flex: 1,
    backgroundColor: 'rgba(124, 58, 237, 0.12)',
    borderRadius: themeTokens.radii.pill,
    paddingVertical: 8,
    alignItems: 'center',
  },
  outboundText: {
    color: '#6D28D9',
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
