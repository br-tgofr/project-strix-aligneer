import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { BentoCard } from '../theme/BentoCard';
import { themeTokens } from '../theme/tokens';

interface SupplierMock {
  id: string;
  companyName: string;
  category: string;
  email: string;
  leadTimeDays: number;
}

const SUPPLIERS: SupplierMock[] = [
  {
    id: 'sup-01',
    companyName: 'TechDisplay Distribuidora Ltda',
    category: 'Eletrônicos',
    email: 'pedidos@techdisplay.com.br',
    leadTimeDays: 4,
  },
  {
    id: 'sup-02',
    companyName: 'KeyPro Periféricos S.A.',
    category: 'Periféricos',
    email: 'comercial@keypro.com.br',
    leadTimeDays: 3,
  },
  {
    id: 'sup-03',
    companyName: 'ConectaCabos & Acessórios',
    category: 'Acessórios',
    email: 'vendas@conectacabos.com.br',
    leadTimeDays: 2,
  },
  {
    id: 'sup-04',
    companyName: 'ErgoOffice Mobiliário Corporativo',
    category: 'Mobiliário',
    email: 'b2b@ergooffice.com.br',
    leadTimeDays: 7,
  },
  {
    id: 'sup-05',
    companyName: 'NetCore Infraestrutura & Redes',
    category: 'Redes & Infra',
    email: 'suprimentos@netcore.com.br',
    leadTimeDays: 5,
  },
];

interface SuppliersSectionProps {
  searchQuery: string;
}

export const SuppliersSection: React.FC<SuppliersSectionProps> = ({ searchQuery }) => {
  const { t } = useTranslation('dashboard');

  const filtered = SUPPLIERS.filter((sup) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.trim().toLowerCase();
    return (
      sup.companyName.toLowerCase().includes(term) ||
      sup.category.toLowerCase().includes(term)
    );
  });

  return (
    <BentoCard hoverable={false} style={styles.container}>
      <View style={styles.headerBlock}>
        <Text style={styles.title}>{t('suppliers.title')}</Text>
        <Text style={styles.subtitle}>{t('suppliers.subtitle')}</Text>
      </View>

      <View style={styles.grid}>
        {filtered.map((sup, idx) => (
          <BentoCard
            key={sup.id}
            padding={16}
            delayMs={Math.min(idx * 45, 220)}
            style={styles.card}
          >
            <View style={styles.pill}>
              <Text style={styles.pillText}>{sup.category}</Text>
            </View>
            <Text style={styles.companyName}>{sup.companyName}</Text>
            <Text style={styles.email}>{sup.email}</Text>
            <Text style={styles.leadTime}>
              {t('suppliers.leadTime', { days: sup.leadTimeDays })}
            </Text>
          </BentoCard>
        ))}
      </View>
    </BentoCard>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headerBlock: {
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  card: {
    flexGrow: 1,
    flexBasis: 260,
    gap: 6,
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 6,
  },
  pillText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '700',
  },
  companyName: {
    fontSize: 15,
    fontWeight: '700',
    color: themeTokens.colors.textPrimary,
  },
  email: {
    fontSize: 12,
    color: themeTokens.colors.textSecondary,
    marginTop: 3,
  },
  leadTime: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
    marginTop: 6,
  },
});
