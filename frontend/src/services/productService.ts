import { apiRequest } from './apiClient';

export type MovementType = 'IN' | 'OUT';

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category_id: string;
  unit_cost: string;
  sale_price: string;
  current_quantity: number;
  min_stock_level: number;
  is_low_stock: boolean;
  total_cost_value: string;
  supplier_id: string | null;
  unit_of_measure: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StockMovementItem {
  id: string;
  product_id: string;
  movement_type: MovementType;
  quantity: number;
  reason: string;
  performed_by: string;
  reference_document: string | null;
  created_at: string;
}

export interface StockSummary {
  total_products: number;
  total_units_in_stock: number;
  total_inventory_value: string;
  low_stock_count: number;
  recent_movements: StockMovementItem[];
}

export interface CreateProductPayload {
  sku: string;
  name: string;
  category_id: string;
  unit_cost: number;
  sale_price: number;
  initial_quantity: number;
  min_stock_level: number;
  unit_of_measure: string;
}

export interface CreateStockMovementPayload {
  product_id: string;
  movement_type: MovementType;
  quantity: number;
  reason: string;
  reference_document?: string;
}

export async function listProducts(
  token: string,
  search?: string
): Promise<ProductItem[]> {
  const query = search?.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : '';
  return apiRequest<ProductItem[]>(`/products${query}`, { token });
}

export async function getStockSummary(token: string): Promise<StockSummary> {
  return apiRequest<StockSummary>('/products/summary', { token });
}

export async function createProduct(
  token: string,
  payload: CreateProductPayload
): Promise<ProductItem> {
  return apiRequest<ProductItem>('/products', {
    method: 'POST',
    token,
    body: payload,
  });
}

export async function registerStockMovement(
  token: string,
  payload: CreateStockMovementPayload
): Promise<StockMovementItem> {
  return apiRequest<StockMovementItem>('/products/movements', {
    method: 'POST',
    token,
    body: payload,
  });
}
