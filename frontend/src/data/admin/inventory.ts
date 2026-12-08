import totalItemsIllustration from '../../assets/admin/dashboard/total-items.svg';
import readyBundlesIllustration from '../../assets/admin/dashboard/ready-bundles.svg';
import lowStockIllustration from '../../assets/admin/dashboard/low-stock.svg';
import deployedIllustration from '../../assets/admin/dashboard/deployed.svg';
import dashboardIcon from '../../assets/admin/inventory/tab-dashboard.svg';
import itemsIcon from '../../assets/admin/inventory/tab-items.svg';
import bundlesIcon from '../../assets/admin/inventory/tab-bundles.svg';
import logIcon from '../../assets/admin/inventory/tab-log.svg';
import foodPackIcon from '../../assets/admin/dashboard/food-pack.svg';
import firstAidKitIcon from '../../assets/admin/dashboard/first-aid-kit.svg';
import { ADMIN_ROUTES } from '../../routes';
import type { StockActivity, StockCategory, StockCategoryKey } from './dashboard';
import { LIVE_ACTIVITY, LOW_STOCK_ALERT } from './dashboard';

/** Mock data for the admin Inventory screens (Figma Desktop - Admin, Inventory frames). */

export interface InventoryTab {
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

/** Inventory Dashboard overview cards (Figma 895:17680). */
export const OVERVIEW_STATS: readonly OverviewStat[] = [
  {
    key: 'total',
    label: 'Total Items',
    value: 46,
    note: '5% this month',
    noteClass: 'text-trend-up',
    trendUp: true,
    illustration: totalItemsIllustration,
    illustrationClass: 'h-21.75 w-25',
  },
  {
    key: 'ready',
    label: 'Ready Bundles',
    value: 2,
    note: 'For deployment',
    noteClass: 'text-ready-ink',
    illustration: readyBundlesIllustration,
    illustrationClass: 'h-17.5 w-22',
  },
  {
    key: 'low-stock',
    label: 'Low Stock Alert',
    value: 1,
    note: 'Needs attention',
    noteClass: 'text-attention-ink',
    illustration: lowStockIllustration,
    illustrationClass: 'h-15.5 w-20',
  },
  {
    key: 'deployed',
    label: 'Deployed',
    value: 10,
    note: 'Active locations',
    noteClass: 'text-deployed-ink',
    illustration: deployedIllustration,
    illustrationClass: 'h-20.5 w-24.25',
  },
];

export interface StockShare extends StockCategory {
  percent: number;
}

/** Stock levels by category, with the bar widths from the design (442 / 139 / 343 / 187 px). */
export const INVENTORY_STOCK: readonly StockShare[] = [
  { key: 'food', label: 'Food & Water', share: 442, percent: 40 },
  { key: 'medical', label: 'Medical', share: 139, percent: 30 },
  { key: 'rescue', label: 'Rescue Gear', share: 343, percent: 15 },
  { key: 'other', label: 'Others', share: 187, percent: 15 },
];

export const INVENTORY_ALERT = LOW_STOCK_ALERT;

export const INVENTORY_ACTIVITY: readonly StockActivity[] = LIVE_ACTIVITY;

/* ---------- Items tab (Figma 895:17836 All, 895:17983 Food & Water) ---------- */

export type ItemCategoryFilter = 'all' | StockCategoryKey;

export interface CategoryChip {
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

/**
 * Rows from the Figma Items frames, verbatim: All / Food & Water / Medical,
 * plus Ropes from Rescue Gear. Others is empty in the design.
 */
export const INVENTORY_ITEMS: readonly InventoryItem[] = [
  { id: 'cdg-0918', name: 'Canned Goods', sku: 'CDG - 2026 - 0918', category: 'food', quantity: 35, unit: 'cans', status: 'in-stock', expiration: '39 Dec 1976' },
  { id: 'ffp-0971', name: 'Family Food Pack', sku: 'FFP - 0971', category: 'food', quantity: 1, unit: 'box', status: 'low-stock', expiration: '39 Dec 1976' },
  { id: 'med-8123', name: 'Trauma First Aid Kit', sku: 'MED - 2026 - 8123', category: 'medical', quantity: 10, unit: 'box', status: 'deployed', expiration: '17 Nov 3050' },
  { id: 'drw-8917', name: 'Drinking Water', sku: 'DRW - 8917', category: 'food', quantity: 0, unit: 'bottles', status: 'no-stock', expiration: 'xx - xxx - xxxx' },
  { id: 'rrg-2212', name: 'Ropes', sku: 'RRG - 2026 - 2212', category: 'rescue', quantity: 16, unit: 'ropes', status: 'in-stock', expiration: 'xx - xxx - xxxx' },
];

export const ITEM_STATUS_LABEL: Record<ItemStatus, string> = {
  'in-stock': 'In Stock',
  'low-stock': 'Low Stock',
  deployed: 'Deployed',
  'no-stock': 'No Stock',
  expired: 'Expired',
};

/** Values shown in the Add new item popup (Figma 895:17618). */
export const NEW_ITEM_DRAFT = {
  name: '',
  sku: 'NEW-0019',
  category: 'food',
  quantity: '0',
  unit: 'boxes',
  expiration: '',
  status: 'in-stock',
} as const;

export const ITEMS_UPDATED_LABEL = 'Updated 5 mins ago';

/* ---------- Bundles tab (Figma 895:18429) ---------- */

export type BundleStatus = 'ready' | 'low-stock';

export interface ReliefBundle {
  id: string;
  name: string;
  count: number;
  contents: string;
  status: BundleStatus;
}

/** Shown as designed; the design's total does not equal the sum of the cards. */
export const READY_BUNDLES_TOTAL = 100;

export const BUNDLES: readonly ReliefBundle[] = [
  { id: 'family-relief', name: 'Family Relief Bundle', count: 240, contents: 'Food, water, hygiene supplies', status: 'ready' },
  { id: 'emergency-medical', name: 'Emergency Medical Bundle', count: 96, contents: 'First aid and trauma supplies', status: 'low-stock' },
  { id: 'evacuation-center', name: 'Evacuation Center Bundle', count: 44, contents: 'Shelter and sanitation supplies', status: 'ready' },
];

/** Add bundle popup (Figma 895:19199): values shown on the left side. */
export const NEW_BUNDLE_DRAFT = {
  name: 'Family Relief Bundle',
  description: 'Food, water, and hygiene supplies',
  quantity: 1,
  status: 'Ready',
} as const;

export interface CatalogEntry {
  itemId: string;
  /** Quantity of this item per bundle. */
  perBundle: number;
  checked: boolean;
}

/** Item catalog on the Add bundle popup. Items with No Stock show as unavailable. */
export const BUNDLE_CATALOG: readonly CatalogEntry[] = [
  { itemId: 'cdg-0918', perBundle: 4, checked: true },
  { itemId: 'ffp-0971', perBundle: 1, checked: false },
  { itemId: 'med-8123', perBundle: 1, checked: false },
  { itemId: 'drw-8917', perBundle: 0, checked: false },
];

/* ---------- Log tab (Figma 895:18364) ---------- */

export const INVENTORY_LOG: readonly StockActivity[] = [
  LIVE_ACTIVITY[0],
  LIVE_ACTIVITY[1],
  {
    id: 'log-3',
    item: 'Drinking Water',
    time: 'Yesterday, 4:04 PM',
    detail: 'Prepositioned at Albay Astrodomoe',
    change: '-120 bottles',
    direction: 'out',
    icon: foodPackIcon,
  },
  {
    id: 'log-4',
    item: 'Rescue Rope, 30m',
    time: 'Today, 10:40 AM',
    detail: 'Procurement delivery received',
    change: '+20 pcs',
    direction: 'in',
    icon: firstAidKitIcon,
  },
];
