import {
  createBundle,
  deleteBundle,
  deleteInventoryItem,
  fetchArchivedItems,
  formatRecordTime,
  restoreInventoryItem,
  type BackendBundleItem,
  type BackendInventoryItem,
  type BundleCreatePayload,
} from './inventoryApi';

/**
 * Item Archive and Bundle Archive (Figma 2370:6072, 2370:6099).
 * Items are archived on the server: the row keeps its stock and history, stops counting toward stock,
 * and Recover restores it. Bundles have no server archive, so their recipe is kept in this browser and
 * Recover creates the bundle again from it.
 */

export interface ArchivedEntry<T> {
  /** Local id of the archive entry. */
  id: string;
  name: string;
  /** "12:32am, 11/21/26". */
  deletedAt: string;
  record: T;
}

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

/** Archived items from the server, most recently archived first. */
export async function listArchivedItems(): Promise<ArchivedEntry<BackendInventoryItem>[]> {
  const items = await fetchArchivedItems();
  return items
    .map((item) => ({
      id: String(item.id),
      name: item.displayName ?? item.name,
      deletedAt: formatRecordTime(item.deletedAt),
      record: item,
    }))
    .sort((a, b) => (b.record.deletedAt ?? '').localeCompare(a.record.deletedAt ?? ''));
}

/** Archives an item on the server; it keeps its stock and history. */
export async function archiveItem(id: number): Promise<void> {
  await deleteInventoryItem(id);
}

/** Restores an archived item with its stock. */
export async function recoverItem(entry: ArchivedEntry<BackendInventoryItem>): Promise<void> {
  await restoreInventoryItem(entry.record.id);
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
