import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ApiError } from '../services/apiClient';
import { createProduct } from '../services/productService';
import { BentoCard } from '../theme/BentoCard';
import { themeTokens } from '../theme/tokens';

interface CreateProductModalProps {
  visible: boolean;
  token: string;
  onClose: () => void;
  onCreated: () => void;
}

export const CreateProductModal: React.FC<CreateProductModalProps> = ({
  visible,
  token,
  onClose,
  onCreated,
}) => {
  const { t: tProd } = useTranslation('products');
  const { t: tCommon } = useTranslation('common');

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [initialQty, setInitialQty] = useState('0');
  const [minStock, setMinStock] = useState('5');
  const [unitOfMeasure, setUnitOfMeasure] = useState('UN');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setSku('');
    setName('');
    setCategoryId('');
    setUnitCost('');
    setSalePrice('');
    setInitialQty('0');
    setMinStock('5');
    setUnitOfMeasure('UN');
    setErrorMessage(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    const parsedCost = Number(unitCost.replace(',', '.'));
    const parsedSale = Number(salePrice.replace(',', '.'));
    const parsedQty = Number.parseInt(initialQty, 10);
    const parsedMin = Number.parseInt(minStock, 10);

    if (
      sku.trim().length < 2 ||
      name.trim().length < 2 ||
      !categoryId.trim() ||
      Number.isNaN(parsedCost) ||
      parsedCost < 0 ||
      Number.isNaN(parsedSale) ||
      parsedSale < 0 ||
      Number.isNaN(parsedQty) ||
      parsedQty < 0 ||
      Number.isNaN(parsedMin) ||
      parsedMin < 0
    ) {
      setErrorMessage(tProd('modal.validationError'));
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await createProduct(token, {
        sku: sku.trim(),
        name: name.trim(),
        category_id: categoryId.trim(),
        unit_cost: parsedCost,
        sale_price: parsedSale,
        initial_quantity: parsedQty,
        min_stock_level: parsedMin,
        unit_of_measure: unitOfMeasure.trim() || 'UN',
      });
      resetForm();
      onCreated();
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage(tCommon('errors.network'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <ScrollView contentContainerStyle={styles.scrollCenter}>
          <BentoCard padding={24} style={styles.modalCard}>
            <Text style={styles.title}>{tProd('modal.createTitle')}</Text>
            <Text style={styles.subtitle}>{tProd('modal.createSubtitle')}</Text>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>{tProd('sku')}</Text>
                <TextInput
                  value={sku}
                  onChangeText={setSku}
                  autoCapitalize="characters"
                  placeholder="EX-SKU-001"
                  placeholderTextColor={themeTokens.colors.textMuted}
                  style={styles.input}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>{tProd('unitOfMeasure')}</Text>
                <TextInput
                  value={unitOfMeasure}
                  onChangeText={setUnitOfMeasure}
                  autoCapitalize="characters"
                  placeholder="UN"
                  placeholderTextColor={themeTokens.colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>{tProd('name')}</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder={tProd('name')}
                placeholderTextColor={themeTokens.colors.textMuted}
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>{tProd('category')}</Text>
              <TextInput
                value={categoryId}
                onChangeText={setCategoryId}
                placeholder={tProd('category')}
                placeholderTextColor={themeTokens.colors.textMuted}
                style={styles.input}
              />
            </View>

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>{tProd('unitCost')}</Text>
                <TextInput
                  value={unitCost}
                  onChangeText={setUnitCost}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={themeTokens.colors.textMuted}
                  style={styles.input}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>{tProd('salePrice')}</Text>
                <TextInput
                  value={salePrice}
                  onChangeText={setSalePrice}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={themeTokens.colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>{tProd('initialQuantity')}</Text>
                <TextInput
                  value={initialQty}
                  onChangeText={setInitialQty}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>{tProd('minStockLevel')}</Text>
                <TextInput
                  value={minStock}
                  onChangeText={setMinStock}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.actionsRow}>
              <Pressable onPress={handleClose} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>{tCommon('actions.cancel')}</Text>
              </Pressable>
              <Pressable
                onPress={handleSubmit}
                disabled={isSubmitting}
                style={[styles.submitBtn, isSubmitting && styles.disabled]}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitText}>{tProd('modal.submitCreate')}</Text>
                )}
              </Pressable>
            </View>
          </BentoCard>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  scrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: themeTokens.colors.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: themeTokens.colors.dangerBg,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: themeTokens.colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  halfField: {
    flex: 1,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: themeTokens.colors.textPrimary,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: themeTokens.colors.inputBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: themeTokens.colors.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  cancelBtn: {
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 11,
    backgroundColor: '#F1F5F9',
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: themeTokens.colors.textSecondary,
  },
  submitBtn: {
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 22,
    paddingVertical: 11,
    backgroundColor: themeTokens.colors.pillActiveBg,
  },
  submitText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  disabled: {
    opacity: 0.65,
  },
});
