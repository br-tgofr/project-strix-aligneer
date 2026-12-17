import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  MovementType,
  ProductItem,
  StockMovementItem,
} from '../services/productService';
import { BentoCard } from '../theme/BentoCard';
import { PillTabs, PillTabOption } from '../theme/PillTabs';
import { themeTokens } from '../theme/tokens';

type MovementFilter = 'ALL' | 'IN' | 'OUT';

interface MovementsSectionProps {
  movements: StockMovementItem[];
  products: ProductItem[];
  searchQuery: string;
  onOpenMovementModal: (type: MovementType) => void;
}

export const MovementsSection: React.FC<MovementsSectionProps> = ({
  movements,
  products,
  searchQuery,
  onOpenMovementModal,
}) => {
  const { t } = useTranslation('stock_movements');
  const [filter, setFilter] = useState<MovementFilter>('ALL');

  const productMap = new Map(products.map((p) => [p.id, p]));

  const filterOptions: PillTabOption<MovementFilter>[] = [
    { key: 'ALL', label: t('all') },
    { key: 'IN', label: t('inbound') },
    { key: 'OUT', label: t('outbound') },
  ];

  const filteredMovements = movements.filter((item) => {
    if (filter !== 'ALL' && item.movement_type !== filter) {
      return false;
    }
    if (searchQuery.trim()) {
      const term = searchQuery.trim().toLowerCase();
      const product = productMap.get(item.product_id);
      const matchProduct =
        product?.name.toLowerCase().includes(term) ||
        product?.sku.toLowerCase().includes(term);
      const matchReason = item.reason.toLowerCase().includes(term);
      return Boolean(matchProduct || matchReason);
    }
    return true;
  });

  return (
    <BentoCard hoverable={false} style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{t('title')}</Text>
          <Text style={styles.subtitle}>{t('subtitle')}</Text>
        </View>

        <View style={styles.controlsRow}>
          <PillTabs
            options={filterOptions}
            activeKey={filter}
            onSelect={setFilter}
            compact
          />
          <Pressable
            onPress={() => onOpenMovementModal('IN')}
            style={({ pressed }) => [styles.inboundBtn, pressed && styles.pressed]}
          >
            <Text style={styles.inboundText}>+ {t('inbound')}</Text>
          </Pressable>
          <Pressable
            onPress={() => onOpenMovementModal('OUT')}
            style={({ pressed }) => [styles.outboundBtn, pressed && styles.pressed]}
          >
            <Text style={styles.outboundText}>− {t('outbound')}</Text>
          </Pressable>
        </View>
      </View>

      {filteredMovements.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>{t('empty')}</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {filteredMovements.map((mov, idx) => {
            const product = productMap.get(mov.product_id);
            const isInbound = mov.movement_type === 'IN';
            return (
              <BentoCard
                key={mov.id}
                padding={14}
                delayMs={Math.min(idx * 35, 220)}
                style={styles.rowCard}
              >
                <View style={styles.rowInner}>
                  <View style={styles.rowLeft}>
                    <View
                      style={[
                        styles.typeBadge,
                        isInbound ? styles.inboundBadge : styles.outboundBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeText,
                          isInbound ? styles.inboundText : styles.outboundText,
                        ]}
                      >
                        {isInbound ? t('inbound') : t('outbound')}
                      </Text>
                    </View>
                    <View style={styles.rowInfo}>
                      <Text style={styles.productName}>
                        {product ? `${product.sku} — ${product.name}` : mov.product_id}
                      </Text>
                      <Text style={styles.reasonText}>
                        {mov.reason}
                        {mov.reference_document ? ` • ${mov.reference_document}` : ''}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.rowRight}>
                    <Text
                      style={[
                        styles.qtyText,
                        isInbound ? styles.inboundQty : styles.outboundQty,
                      ]}
                    >
                      {isInbound ? '+' : '−'}
                      {mov.quantity}
                    </Text>
                    <Text style={styles.dateText}>
                      {new Date(mov.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </BentoCard>
            );
          })}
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
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  inboundBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  outboundBtn: {
    backgroundColor: 'rgba(124, 58, 237, 0.14)',
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  inboundText: {
    color: '#047857',
    fontSize: 12,
    fontWeight: '700',
  },
  outboundText: {
    color: '#6D28D9',
    fontSize: 12,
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
  list: {
    gap: 10,
  },
  rowCard: {
    width: '100%',
  },
  rowInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  typeBadge: {
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  inboundBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
  },
  outboundBadge: {
    backgroundColor: 'rgba(124, 58, 237, 0.14)',
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
  reasonText: {
    fontSize: 12,
    color: themeTokens.colors.textSecondary,
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  qtyText: {
    fontSize: 16,
    fontWeight: '800',
  },
  inboundQty: {
    color: '#059669',
  },
  outboundQty: {
    color: '#7C3AED',
  },
  dateText: {
    fontSize: 11,
    color: themeTokens.colors.textMuted,
  },
  pressed: {
    opacity: 0.85,
  },
});
