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

/** A Stock Distribution segment on the desktop Inventory overview, where Medicine is split out of Medical. */
export interface DistributionShare extends Omit<StockShare, 'key'> {
  key: StockCategoryKey | 'medicine';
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

/* ---------- Item categories (Figma 2370:6267 Items, 2370:6011 Edit Item, 2370:5952 Add new item) ---------- */

/** The Category picked in the item form, and the desktop Items tab chips. */
export type ItemGroupKey = 'food' | 'beverages' | 'medical' | 'rescue' | 'medicine' | 'others';

export type BackendCategoryKey =
  | 'FOOD_AND_WATER'
  | 'MEDICAL'
  | 'RESCUE_GEAR'
  | 'CLOTHING'
  | 'SHELTER_MATERIALS'
  | 'EQUIPMENT';

export interface ItemGroup {
  key: ItemGroupKey;
  label: string;
  /** Stock group the backend files the item under. */
  backend: BackendCategoryKey;
  /** Subcategory suggestions; each maps to its subtype suggestions. */
  subcategories: Readonly<Record<string, readonly string[]>>;
}

export const ITEM_GROUPS: readonly ItemGroup[] = [
  {
    key: 'food',
    label: 'Food',
    backend: 'FOOD_AND_WATER',
    subcategories: {
      'Canned Goods': ['Sardines', 'Corned Beef', 'Meat Loaf', 'Tuna'],
      'Rice & Grains': ['Rice', 'Oats', 'Cereal'],
      'Instant Food': ['Instant Noodles', 'Instant Soup', 'Ready-to-eat Meal'],
      'Infant Food': ['Powdered Milk', 'Baby Formula', 'Baby Food'],
      'Food Packs': ['Family Food Pack', 'Individual Food Pack'],
    },
  },
  {
    key: 'beverages',
    label: 'Beverages',
    backend: 'FOOD_AND_WATER',
    subcategories: {
      'Drinking Water': ['Bottled Water', 'Water Gallon', 'Water Sachet'],
      'Hot Drinks': ['Coffee Pack', 'Tea', 'Chocolate Drink'],
      'Juice & Electrolytes': ['Juice Drink', 'Oral Rehydration Salts', 'Electrolyte Drink'],
    },
  },
  {
    key: 'medical',
    label: 'Medical',
    backend: 'MEDICAL',
    subcategories: {
      'First Aid': ['Trauma Kit', 'First Aid Kit', 'Bandages', 'Gauze'],
      'Protective Equipment': ['Face Masks', 'Gloves', 'Face Shields'],
      'Medical Devices': ['Thermometer', 'Blood Pressure Monitor', 'Stretcher'],
    },
  },
  {
    key: 'rescue',
    label: 'Rescue Gear',
    backend: 'RESCUE_GEAR',
    subcategories: {
      'Water Rescue': ['Life Vest', 'Life Ring', 'Rescue Rope'],
      'Lighting & Power': ['Flashlight', 'Headlamp', 'Batteries', 'Generator'],
      'Tools': ['Shovel', 'Chainsaw', 'Bolt Cutter'],
      'Communication': ['Two-way Radio', 'Megaphone', 'Whistle'],
    },
  },
  {
    key: 'medicine',
    label: 'Medicine',
    backend: 'MEDICAL',
    subcategories: {
      'Pain & Fever': ['Paracetamol', 'Ibuprofen', 'Mefenamic Acid'],
      'Antibiotics': ['Amoxicillin', 'Doxycycline', 'Cotrimoxazole'],
      'Vitamins': ['Multivitamins', 'Vitamin C', 'Pediatric Vitamins'],
      'Maintenance': ['Antihypertensive', 'Antidiabetic', 'Antihistamine'],
    },
  },
  {
    key: 'others',
    label: 'Others',
    backend: 'EQUIPMENT',
    subcategories: {
      'Clothing': ['Shirts', 'Blankets', 'Slippers'],
      'Shelter Materials': ['Tents', 'Tarpaulin', 'Sleeping Mats', 'Mosquito Nets'],
      'Hygiene': ['Hygiene Kit', 'Soap', 'Sanitary Pads', 'Diapers'],
      'Emergency Equipment': ['Water Container', 'Cooking Set', 'Fire Extinguisher'],
    },
  },
];

/** Items-tab filter: All, one category, or one of the backend groups under the Others menu. */
export type ItemGroupFilter = 'all' | ItemGroupKey | 'clothing' | 'shelter' | 'equipment';

/** Chips in design order (All, Food, Beverages, Medical, Rescue Gear, Medicine, Others ▾). */
export const ITEM_GROUP_CHIPS: readonly { key: ItemGroupFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'food', label: 'Food' },
  { key: 'beverages', label: 'Beverages' },
  { key: 'medical', label: 'Medical' },
  { key: 'rescue', label: 'Rescue Gear' },
  { key: 'medicine', label: 'Medicine' },
];

/** Entries of the Others ▾ chip menu: the backend groups that Others covers. */
export const OTHERS_MENU: readonly { key: ItemGroupFilter; label: string; backend?: BackendCategoryKey }[] = [
  { key: 'others', label: 'All others' },
  { key: 'clothing', label: 'Clothing', backend: 'CLOTHING' },
  { key: 'shelter', label: 'Shelter Materials', backend: 'SHELTER_MATERIALS' },
  { key: 'equipment', label: 'Emergency Equipment', backend: 'EQUIPMENT' },
];

/** Brand suggestions in the item form (free text is allowed too). */
export const BRAND_SUGGESTIONS: readonly string[] = [
  'Government Issue',
  'DSWD',
  'Red Cross',
  'Century',
  'Ligo',
  'Nissin',
  'Lucky Me!',
  'Nestlé',
  'Wilkins',
  'Unilab',
  'Generic',
];

/** Units in the item form. */
export const UNIT_OPTIONS: readonly string[] = [
  'pcs', 'cans', 'bottles', 'boxes', 'box', 'packs', 'bags', 'kits', 'kg', 'liters', 'rolls', 'sets',
];

/** Supplier suggestions in the item form (free text is allowed too). */
export const SUPPLIER_SUGGESTIONS: readonly string[] = ['Government', 'DSWD', 'DOH', 'Red Cross', 'Private donor', 'Procurement'];

/** Where an item belongs: the saved form Category, or a best guess from the stock group for older items. */
export function itemGroupOf(displayCategory: string | null | undefined, backend: BackendCategoryKey): ItemGroup {
  const saved = ITEM_GROUPS.find((group) => group.label === displayCategory);
  if (saved) return saved;
  const key: ItemGroupKey =
    backend === 'FOOD_AND_WATER' ? 'food' : backend === 'MEDICAL' ? 'medical' : backend === 'RESCUE_GEAR' ? 'rescue' : 'others';
  return ITEM_GROUPS.find((group) => group.key === key)!;
}

/** Whether an item passes an Items-tab filter. */
export function matchesItemGroup(filter: ItemGroupFilter, group: ItemGroupKey, backend: BackendCategoryKey): boolean {
  if (filter === 'all') return true;
  const other = OTHERS_MENU.find((entry) => entry.key === filter && entry.backend);
  if (other) return group === 'others' && backend === other.backend;
  return filter === group;
}

/* ---------- Bundle templates (Figma 2370:7236 Add bundle, 2370:7352 Edit bundle) ---------- */

/** Bundle name ▾ and Description ▾ suggestions; picking a name fills its description. */
export const BUNDLE_TEMPLATES: readonly { name: string; description: string }[] = [
  { name: 'Family Relief Bundle', description: 'Food, water, and hygiene supplies' },
  { name: 'Emergency Medical Bundle', description: 'First aid and trauma supplies' },
  { name: 'Evacuation Center Bundle', description: 'Shelter and sanitation supplies' },
  { name: 'Infant Care Bundle', description: 'Milk, diapers, and baby essentials' },
  { name: 'Hygiene Bundle', description: 'Soap, toothpaste, and sanitary supplies' },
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

