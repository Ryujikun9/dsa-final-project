import {
  createBundle,
  createInventoryItem,
  deleteBundle,
  deleteInventoryItem,
  fetchInventoryItem,
  formatRecordTime,
  type BackendBundleItem,
  type BundleCreatePayload,
  type ItemCreatePayload,
} from './inventoryApi';

/**
 * Item Archive and Bundle Archive (Figma 2370:6072, 2370:6099).
 * Archiving keeps a copy of the record in this browser, then deletes it on the server, so it no longer
 * counts toward stock. Recover creates it again from that copy.
 */

export interface ArchivedEntry<T> {
  /** Local id of the archive entry. */
  id: string;
  name: string;
  /** "12:32am, 11/21/26". */
  deletedAt: string;
  record: T;
}

const ITEM_KEY = 'sinag.inventory.archive.items';
const BUNDLE_KEY = 'sinag.inventory.archive.bundles';

function read<T>(key: string): ArchivedEntry<T>[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ArchivedEntry<T>[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, entries: ArchivedEntry<T>[]): void {
  localStorage.setItem(key, JSON.stringify(entries));
}

function push<T>(key: string, name: string, record: T): void {
  const entry: ArchivedEntry<T> = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    deletedAt: formatRecordTime(new Date().toISOString()),
    record,
  };
  write(key, [entry, ...read<T>(key)]);
}

function remove(key: string, id: string): void {
  write(key, read(key).filter((entry) => entry.id !== id));
}

/* ---------- Items ---------- */

export function listArchivedItems(): ArchivedEntry<ItemCreatePayload>[] {
  return read<ItemCreatePayload>(ITEM_KEY);
}

/** Archives an item: saves its current record, then deletes it on the server. */
export async function archiveItem(id: number): Promise<void> {
  const item = await fetchInventoryItem(id);
  await deleteInventoryItem(id);
  push<ItemCreatePayload>(ITEM_KEY, item.name, {
    sku: item.sku,
    name: item.name,
    category: item.category,
    quantity: item.quantity,
    unit: item.unit,
    lowStockThreshold: item.lowStockThreshold,
    expirationDate: item.expirationDate,
    supplier: item.supplier,
    displayCategory: item.displayCategory ?? null,
    subcategory: item.subcategory ?? null,
    subtype: item.subtype ?? null,
    brand: item.brand ?? null,
  });
}

/** Recovers an archived item: creates it again with its saved record and stock. */
export async function recoverItem(entry: ArchivedEntry<ItemCreatePayload>): Promise<void> {
  await createInventoryItem(entry.record);
  remove(ITEM_KEY, entry.id);
}

/* ---------- Bundles ---------- */

export function listArchivedBundles(): ArchivedEntry<BundleCreatePayload>[] {
  return read<BundleCreatePayload>(BUNDLE_KEY);
}

/** Archives a bundle: saves its recipe, then deletes it on the server. */
export async function archiveBundle(bundle: {
  backendId: number;
  bundleCode: string;
  name: string;
  description: string;
  recipeItems: BackendBundleItem[];
}): Promise<void> {
  await deleteBundle(bundle.backendId);
  push<BundleCreatePayload>(BUNDLE_KEY, bundle.name, {
    bundleCode: bundle.bundleCode,
    name: bundle.name,
    description: bundle.description || undefined,
    items: bundle.recipeItems
      .filter((ri) => ri.item)
      .map((ri) => ({ itemId: ri.item.id, quantityRequired: ri.quantityRequired })),
    quantity: 0,
  });
}

/** Recovers an archived bundle with its recipe. Assembled kits are not restored; assemble them again. */
export async function recoverBundle(entry: ArchivedEntry<BundleCreatePayload>): Promise<void> {
  await createBundle(entry.record);
  remove(BUNDLE_KEY, entry.id);
}
