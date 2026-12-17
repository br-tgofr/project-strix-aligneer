import React, { useEffect, useState } from 'react';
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
import {
  MovementType,
  ProductItem,
  registerStockMovement,
} from '../services/productService';
import { BentoCard } from '../theme/BentoCard';
import { themeTokens } from '../theme/tokens';

interface StockMovementModalProps {
  visible: boolean;
  movementType: MovementType;
  products: ProductItem[];
  initialProductId?: string | null;
  token: string;
  onClose: () => void;
  onRecorded: () => void;
}

export const StockMovementModal: React.FC<StockMovementModalProps> = ({
  visible,
  movementType,
  products,
  initialProductId,
  token,
  onClose,
  onRecorded,
}) => {
  const { t: tMov } = useTranslation('stock_movements');
  const { t: tCommon } = useTranslation('common');

  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');
  const [referenceDocument, setReferenceDocument] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setSelectedProductId(initialProductId || products[0]?.id || '');
      setQuantity('1');
      setReason('');
      setReferenceDocument('');
      setErrorMessage(null);
    }
  }, [visible, initialProductId, products]);

  const handleSubmit = async () => {
    const parsedQty = Number.parseInt(quantity, 10);
    if (!selectedProductId || Number.isNaN(parsedQty) || parsedQty <= 0 || reason.trim().length < 3) {
      setErrorMessage(tMov('modal.validationError'));
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await registerStockMovement(token, {
        product_id: selectedProductId,
        movement_type: movementType,
        quantity: parsedQty,
        reason: reason.trim(),
        reference_document: referenceDocument.trim() || undefined,
      });
      onRecorded();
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <ScrollView contentContainerStyle={styles.scrollCenter}>
          <BentoCard padding={24} style={styles.modalCard}>
            <Text style={styles.title}>
              {movementType === 'IN' ? tMov('modal.inboundTitle') : tMov('modal.outboundTitle')}
            </Text>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>{tMov('modal.selectProduct')}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productPills}
            >
              {products.map((product) => {
                const isSelected = product.id === selectedProductId;
                return (
                  <Pressable
                    key={product.id}
                    onPress={() => setSelectedProductId(product.id)}
                    style={[
                      styles.productPill,
                      isSelected ? styles.pillActive : styles.pillInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        isSelected ? styles.pillTextActive : styles.pillTextInactive,
                      ]}
                    >
                      {product.sku} ({product.current_quantity})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.field}>
              <Text style={styles.label}>{tMov('quantity')}</Text>
              <TextInput
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>{tMov('reason')}</Text>
              <TextInput
                value={reason}
                onChangeText={setReason}
                placeholder={tMov('reasonPlaceholder')}
                placeholderTextColor={themeTokens.colors.textMuted}
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>{tMov('referenceDocument')}</Text>
              <TextInput
                value={referenceDocument}
                onChangeText={setReferenceDocument}
                placeholder={tMov('referencePlaceholder')}
                placeholderTextColor={themeTokens.colors.textMuted}
                style={styles.input}
              />
            </View>

            <View style={styles.actionsRow}>
              <Pressable onPress={onClose} style={styles.cancelBtn}>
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
                  <Text style={styles.submitText}>{tMov('modal.submitMovement')}</Text>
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
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
    marginBottom: 14,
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
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: themeTokens.colors.textPrimary,
    marginBottom: 6,
  },
  productPills: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 14,
  },
  productPill: {
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: themeTokens.colors.pillActiveBg,
    borderColor: themeTokens.colors.pillActiveBg,
  },
  pillInactive: {
    backgroundColor: '#F8FAFC',
    borderColor: themeTokens.colors.inputBorder,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  pillTextInactive: {
    color: themeTokens.colors.textSecondary,
  },
  field: {
    marginBottom: 12,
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
