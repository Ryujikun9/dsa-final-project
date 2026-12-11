import dashboardIcon from '../../assets/admin/inventory/tab-dashboard.svg';
import itemsIcon from '../../assets/admin/inventory/tab-items.svg';
import bundlesIcon from '../../assets/admin/inventory/tab-bundles.svg';
import logIcon from '../../assets/admin/inventory/tab-log.svg';
import { ADMIN_ROUTES } from '../../routes';
import type { StockCategory, StockCategoryKey } from './dashboard';

/** Mock data for the admin Inventory screens (Figma Desktop - Admin, Inventory frames). */

interface InventoryTab {
  label: string;
  to: string;
  icon: string;
}

/** Tabs shared by every Inventory page. */
export const INVENTORY_TABS: readonly InventoryTab[] = [
  { label: 'Dashboard', to: ADMIN_ROUTES.inventoryDashboard, icon: dashboardIcon },
  { label: 'Items', to: ADMIN_ROUTES.inventoryItems, icon: itemsIcon },
  { label: 'Bundles', to: ADMIN_ROUTES.inventoryBundles, icon: bundlesIcon },
  { label: 'Log', to: ADMIN_ROUTES.inventoryLog, icon: logIcon },
];

export interface OverviewStat {
  key: 'total' | 'ready' | 'low-stock' | 'deployed';
  label: string;
  value: number;
  note: string;
  /** Text color class of the note under the number. */
  noteClass: string;
  /** Show an up arrow before the note (month-over-month change). */
  trendUp?: boolean;
  illustration: string;
  /** Size of the illustration, from the Figma frame. */
  illustrationClass: string;
}

export interface StockShare extends StockCategory {
  percent: number;
}

/* ---------- Items tab (Figma 895:17836 All, 895:17983 Food & Water) ---------- */

export type ItemCategoryFilter = 'all' | StockCategoryKey;

interface CategoryChip {
  key: ItemCategoryFilter;
  label: string;
}

/** Category chips above the items table, in design order. */
export const ITEM_CATEGORY_CHIPS: readonly CategoryChip[] = [
  { key: 'all', label: 'All' },
  { key: 'food', label: 'Food & Water' },
  { key: 'medical', label: 'Medical' },
  { key: 'rescue', label: 'Rescue Gear' },
  { key: 'other', label: 'Others' },
];

export type ItemStatus = 'in-stock' | 'low-stock' | 'deployed' | 'no-stock' | 'expired';

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: StockCategoryKey;
  quantity: number;
  unit: string;
  status: ItemStatus;
  /** Shown as written in the design, including its placeholder dates. */
  expiration: string;
}

export const ITEM_STATUS_LABEL: Record<ItemStatus, string> = {
  'in-stock': 'In Stock',
  'low-stock': 'Low Stock',
  deployed: 'Deployed',
  'no-stock': 'No Stock',
  expired: 'Expired',
};

/* ---------- Bundles tab (Figma 895:18429) ---------- */

export type BundleStatus = 'ready' | 'low-stock';

export interface ReliefBundle {
  id: string;
  name: string;
  count: number;
  contents: string;
  status: BundleStatus;
}

/* ---------- Log tab (Figma 895:18364) ---------- */

