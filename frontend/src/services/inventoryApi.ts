import foodPackIcon from '../assets/admin/dashboard/food-pack.svg';
import firstAidKitIcon from '../assets/admin/dashboard/first-aid-kit.svg';
import type { StockActivity, StockCategoryKey } from '../data/admin/dashboard';
import type {
  InventoryItem as UiInventoryItem,
  ItemStatus as UiItemStatus,
  ReliefBundle as UiReliefBundle,
} from '../data/admin/inventory';
import { apiFetch, apiUrl } from './api';

export type BackendItemCategory =
  | 'FOOD_AND_WATER'
  | 'MEDICAL'
  | 'RESCUE_GEAR'
  | 'CLOTHING'
  | 'SHELTER_MATERIALS'
  | 'EQUIPMENT';

type BackendItemStatus =
  | 'AVAILABLE'
  | 'LOW_STOCK'
  | 'RESTOCK_NEEDED'
  | 'OUT_OF_STOCK'
  | 'DEPLOYED'
  | 'EXPIRED';

export interface BackendInventoryItem {
  id: number;
  sku: string;
  name: string;
  category: BackendItemCategory;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
  expirationDate: string | null;
  supplier: string | null;
  status: BackendItemStatus;
  createdAt?: string;
  updatedAt?: string;
}

interface ItemCreatePayload {
  sku: string;
  name: string;
  category: BackendItemCategory;
  quantity: number;
  unit: string;
  lowStockThreshold?: number;
  expirationDate?: string | null;
  supplier?: string | null;
}

interface ItemUpdatePayload {
  name?: string;
  category?: BackendItemCategory;
  unit?: string;
  lowStockThreshold?: number;
  expirationDate?: string | null;
  supplier?: string | null;
}

interface StockAdjustmentPayload {
  adjustmentQuantity: number;
  remarks?: string;
}

interface BackendBundleItem {
  id: number;
  item: BackendInventoryItem;
  quantityRequired: number;
}

interface BackendBundleWithCalc {
  id: number;
  bundleCode: string;
  name: string;
  description: string | null;
  createdAt?: string;
  /** Kits already assembled and available for deployment. */
  assembledCount?: number;
  /** How many more kits current stock could still produce (Greedy Bottleneck). */
  maxProducibleKits: number;
  bottleneckItemId: number | null;
  bottleneckItemName: string | null;
  bottleneckAvailable: number;
  bottleneckRequiredPerKit: number;
  recipeItems: BackendBundleItem[];
}

interface BundleCreatePayload {
  bundleCode: string;
  name: string;
  description?: string;
  items: { itemId: number; quantityRequired: number }[];
  /** Kits to assemble immediately on create (deducts component stock). */
  quantity?: number;
}

interface BackendDashboardSummary {
  totalItems: number;
  totalStockQuantity: number;
  availableCount: number;
  lowStockCount: number;
  restockNeededCount: number;
  outOfStockCount: number;
  expiredCount: number;
  expiringSoonCount: number;
  deployedCount?: number;
  readyBundlesCount?: number;
}

interface BackendStockTransaction {
  id: number;
  itemId: number | null;
  itemSku: string | null;
  itemName: string | null;
  bundleId: number | null;
  bundleName: string | null;
  transactionType: string;
  quantityChanged: number;
  previousQuantity: number;
  newQuantity: number;
  sourceSubsystem: string | null;
  remarks: string | null;
  timestamp: string;
}

/* ---------- Mapping Helpers ---------- */

export function toUiCategory(category: BackendItemCategory): StockCategoryKey {
  switch (category) {
    case 'FOOD_AND_WATER':
      return 'food';
    case 'MEDICAL':
      return 'medical';
    case 'RESCUE_GEAR':
      return 'rescue';
    default:
      return 'other';
  }
}

function toUiStatus(status: BackendItemStatus): UiItemStatus {
  switch (status) {
    case 'AVAILABLE':
      return 'in-stock';
    case 'LOW_STOCK':
    case 'RESTOCK_NEEDED':
      return 'low-stock';
    case 'DEPLOYED':
      return 'deployed';
    case 'EXPIRED':
      return 'expired';
    case 'OUT_OF_STOCK':
    default:
      return 'no-stock';
  }
}

function formatExpirationDate(dateStr: string | null): string {
  if (!dateStr) return 'No expiration';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function toUiInventoryItem(item: BackendInventoryItem): UiInventoryItem & {
  backendId: number;
  rawExpiration: string;
  lowStockThreshold: number;
  supplier: string;
  backendCategory: BackendItemCategory;
} {
  return {
    id: String(item.id),
    backendId: item.id,
    name: item.name,
    sku: item.sku,
    category: toUiCategory(item.category),
    backendCategory: item.category,
    quantity: item.quantity,
    unit: item.unit,
    status: toUiStatus(item.status),
    expiration: formatExpirationDate(item.expirationDate),
    rawExpiration: item.expirationDate ?? '',
    lowStockThreshold: item.lowStockThreshold,
    supplier: item.supplier ?? '',
  };
}

export function toUiBundle(bundle: BackendBundleWithCalc): UiReliefBundle & {
  backendId: number;
  bundleCode: string;
  description: string;
  bottleneckItemName: string | null;
  maxProducibleKits: number;
  recipeItems: BackendBundleItem[];
} {
  const contentsSummary =
    bundle.recipeItems && bundle.recipeItems.length > 0
      ? bundle.recipeItems.map((ri) => `${ri.quantityRequired}× ${ri.item?.name ?? 'Item'}`).join(', ')
      : bundle.description || 'No recipe items';

  return {
    id: String(bundle.id),
    backendId: bundle.id,
    bundleCode: bundle.bundleCode,
    description: bundle.description ?? '',
    name: bundle.name,
    count: bundle.assembledCount ?? 0,
    contents: contentsSummary,
    status: (bundle.assembledCount ?? 0) > 0 ? 'ready' : 'low-stock',
    bottleneckItemName: bundle.bottleneckItemName,
    maxProducibleKits: bundle.maxProducibleKits ?? 0,
    recipeItems: bundle.recipeItems ?? [],
  };
}

export function toStockActivity(tx: BackendStockTransaction): StockActivity {
  const isOut = tx.quantityChanged < 0;
  const formattedTime = tx.timestamp
    ? new Date(tx.timestamp).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : 'Just now';

  const isMedical = (tx.itemName ?? '').toLowerCase().includes('aid') || (tx.itemName ?? '').toLowerCase().includes('med');

  return {
    id: String(tx.id),
    item: tx.bundleName ? `${tx.bundleName} (${tx.itemName ?? ''})` : tx.itemName ?? tx.itemSku ?? 'Inventory Item',
    time: formattedTime,
    detail: tx.remarks || tx.transactionType,
    change: `${tx.quantityChanged > 0 ? '+' : ''}${tx.quantityChanged}`,
    direction: isOut ? 'out' : 'in',
    icon: isMedical ? firstAidKitIcon : foodPackIcon,
  };
}

/* ---------- REST API Calls ---------- */

export async function fetchInventoryItems(params?: {
  category?: BackendItemCategory;
  status?: BackendItemStatus;
  search?: string;
}): Promise<BackendInventoryItem[]> {
  const qs = new URLSearchParams();
  if (params?.category) qs.set('category', params.category);
  if (params?.status) qs.set('status', params.status);
  if (params?.search) qs.set('search', params.search);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return apiFetch<BackendInventoryItem[]>(`/v1/inventory/items${suffix}`);
}

export async function searchInventoryTrie(query: string): Promise<BackendInventoryItem[]> {
  return apiFetch<BackendInventoryItem[]>(`/v1/inventory/search/trie?q=${encodeURIComponent(query)}`);
}

export async function createInventoryItem(payload: ItemCreatePayload): Promise<BackendInventoryItem> {
  return apiFetch<BackendInventoryItem>('/v1/inventory/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateInventoryItem(id: number, payload: ItemUpdatePayload): Promise<BackendInventoryItem> {
  return apiFetch<BackendInventoryItem>(`/v1/inventory/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function adjustInventoryStock(
  id: number,
  payload: StockAdjustmentPayload,
): Promise<BackendInventoryItem> {
  return apiFetch<BackendInventoryItem>(`/v1/inventory/items/${id}/adjust`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteInventoryItem(id: number): Promise<void> {
  await apiFetch<unknown>(`/v1/inventory/items/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchBundles(): Promise<BackendBundleWithCalc[]> {
  return apiFetch<BackendBundleWithCalc[]>('/v1/inventory/bundles');
}

export async function createBundle(payload: BundleCreatePayload): Promise<unknown> {
  return apiFetch<unknown>('/v1/inventory/bundles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function assembleBundle(id: number, count = 1): Promise<unknown> {
  return apiFetch<unknown>(`/v1/inventory/bundles/${id}/assemble?count=${count}`, {
    method: 'POST',
  });
}

export async function updateBundle(id: number, payload: BundleCreatePayload): Promise<unknown> {
  return apiFetch<unknown>(`/v1/inventory/bundles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteBundle(id: number): Promise<void> {
  await apiFetch<unknown>(`/v1/inventory/bundles/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchDashboardSummary(): Promise<BackendDashboardSummary> {
  return apiFetch<BackendDashboardSummary>('/v1/inventory/dashboard/summary');
}

export async function fetchRecentTransactions(): Promise<BackendStockTransaction[]> {
  return apiFetch<BackendStockTransaction[]>('/v1/inventory/transactions/recent');
}

export async function fetchAllTransactions(): Promise<BackendStockTransaction[]> {
  return apiFetch<BackendStockTransaction[]>('/v1/inventory/transactions');
}

export function downloadInventoryExcel(): void {
  window.open(apiUrl('/v1/inventory/export/excel'), '_blank', 'noopener');
}

export type InventoryStatKey = 'total' | 'ready' | 'low-stock' | 'deployed';

/** The four inventory summary card numbers, shared by the Inventory Dashboard and both Admin Dashboards so they always agree. */
export async function fetchInventoryStatValues(): Promise<Record<InventoryStatKey, number>> {
  const summary = await fetchDashboardSummary();
  return {
    total: summary.totalItems,
    ready: summary.readyBundlesCount ?? 0,
    'low-stock': summary.lowStockCount + summary.restockNeededCount + summary.outOfStockCount,
    deployed: summary.totalStockQuantity,
  };
}
