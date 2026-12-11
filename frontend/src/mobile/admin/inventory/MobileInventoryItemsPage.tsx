import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import plusIcon from '../../../assets/admin/inventory/add.svg';
import exportIcon from '../../../assets/admin/inventory/export-navy.svg';
import filterIcon from '../../../assets/admin/inventory/filter-navy.svg';
import emptyIcon from '../../../assets/admin/dashboard/food-pack.svg';
import searchIcon from '../../../assets/records/search.svg';
import {
  ITEM_CATEGORY_CHIPS,
  type ItemCategoryFilter,
} from '../../../data/admin/inventory';
import type { ItemSortMode } from '../../../features/admin/inventory/components/ItemsToolbar';
import { ADMIN_ROUTES } from '../../../routes';
import {
  downloadInventoryExcel,
  fetchInventoryItems,
  searchInventoryTrie,
  toUiInventoryItem,
} from '../../../services/inventoryApi';
import { MobileItemCard } from './components/MobileItemCard';
import { MobileItemForm, type MobileEditableItem } from './components/MobileItemForm';
import { MobileScreenHeading } from './components/MobileScreenHeading';

const TOOL = 'flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-card border border-mobile-tab-border bg-white px-2.5 text-inv-sm font-semibold text-navy';

const SORT_ORDER: ItemSortMode[] = ['default', 'name', 'qty-asc', 'qty-desc', 'exp-asc'];
const SORT_LABELS: Record<ItemSortMode, string> = {
  default: 'Filter & Sort',
  name: 'Sort: Name A–Z',
  'qty-asc': 'Sort: Qty Low–High',
  'qty-desc': 'Sort: Qty High–Low',
  'exp-asc': 'Sort: Exp. Date',
};

function readCategory(value: string | null): ItemCategoryFilter {
  return ITEM_CATEGORY_CHIPS.find((chip) => chip.key === value)?.key ?? 'all';
}

/** Inventory - Items on mobile, wired to Spring Boot API + Trie search + Excel export. */
export function MobileInventoryItemsPage() {
  const [params] = useSearchParams();
  const category = readCategory(params.get('category'));
  const [items, setItems] = useState<MobileEditableItem[]>([]);
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<ItemSortMode>('default');
  const [form, setForm] = useState<'add' | MobileEditableItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async (searchText: string) => {
    try {
      const trimmed = searchText.trim();
      const raw = trimmed ? await searchInventoryTrie(trimmed) : await fetchInventoryItems();
      setItems(raw.map(toUiInventoryItem));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch inventory items');
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadItems(query);
    }, query.trim() ? 200 : 0);
    return () => clearTimeout(timer);
  }, [query, loadItems]);

  const visibleItems = useMemo(() => {
    const filtered = category === 'all' ? items : items.filter((item) => item.category === category);
    const copy = [...filtered];
    if (sortMode === 'name') {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'qty-asc') {
      copy.sort((a, b) => a.quantity - b.quantity);
    } else if (sortMode === 'qty-desc') {
      copy.sort((a, b) => b.quantity - a.quantity);
    } else if (sortMode === 'exp-asc') {
      copy.sort((a, b) => {
        if (!a.rawExpiration && !b.rawExpiration) return 0;
        if (!a.rawExpiration) return 1;
        if (!b.rawExpiration) return -1;
        return a.rawExpiration.localeCompare(b.rawExpiration);
      });
    } else {
      copy.sort((a, b) => b.backendId - a.backendId);
    }
    return copy;
  }, [items, category, sortMode]);

  const categoryLabel = ITEM_CATEGORY_CHIPS.find((chip) => chip.key === category)?.label ?? '';
  const handleCycleSort = () => {
    setSortMode((prev) => SORT_ORDER[(SORT_ORDER.indexOf(prev) + 1) % SORT_ORDER.length]);
  };

  return (
    <>
      <MobileScreenHeading
        title="Inventory Items"
        action={
          <button
            type="button"
            onClick={() => setForm('add')}
            className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-card bg-navy px-2.5 text-inv-sm font-semibold text-white hover:brightness-125"
          >
            <img src={plusIcon} alt="" className="h-4 w-3.5" />
            Add
          </button>
        }
      />
      <div className="flex flex-col gap-2">
        <label className="flex min-h-11.5 items-center gap-2 rounded-card border border-mobile-tab-border bg-white px-2.5 focus-within:border-inv-link">
          <img src={searchIcon} alt="" className="h-4.5 w-4.25 opacity-50" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search items, names or SKU"
            aria-label="Search items, names or SKU"
            className="min-w-0 flex-1 bg-transparent text-inv-sm text-inv-ink outline-none placeholder:text-mobile-tab-text"
          />
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={handleCycleSort} className={TOOL}>
            <img src={filterIcon} alt="" className="h-3.25 w-4" />
            {SORT_LABELS[sortMode]}
          </button>
          <button type="button" onClick={downloadInventoryExcel} className={TOOL}>
            <img src={exportIcon} alt="" className="h-3.5 w-4" />
            Export Excel
          </button>
        </div>
        <nav aria-label="Item categories" className="flex flex-wrap gap-1.5">
          {ITEM_CATEGORY_CHIPS.map((chip) => {
            const active = chip.key === category;
            return (
              <Link
                key={chip.key}
                to={chip.key === 'all' ? ADMIN_ROUTES.inventoryItems : `${ADMIN_ROUTES.inventoryItems}?category=${chip.key}`}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-[20px] px-2.25 text-inv-2xs font-semibold ${
                  active ? 'bg-navy text-white' : 'border border-mobile-tab-border bg-white text-navy'
                }`}
              >
                {chip.label}
              </Link>
            );
          })}
        </nav>
      </div>
      {error && (
        <div className="rounded-[12px] border border-red-300 bg-red-50 px-3 py-2 text-inv-xs font-medium text-red-700">
          {error}
        </div>
      )}
      <p className="flex items-center gap-1">
        <span className="flex-1 text-inv-xs font-semibold text-inv-ink">
          {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'} found
        </span>
      </p>
      {visibleItems.length > 0 ? (
        <ul className="flex flex-col gap-2.25">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <MobileItemCard item={item} onEdit={() => setForm(item)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-1.5 rounded-[14px] border border-mobile-tab-border bg-white px-4 py-6 text-center">
          <img src={emptyIcon} alt="" className="h-5 w-5.5" />
          <p className="mt-1 text-inv-name font-bold text-inv-ink">
            {query.trim() ? 'No matching items' : `No items in ${categoryLabel}`}
          </p>
          <p className="text-inv-xs text-mobile-tab-text">
            {query.trim() ? 'Try another search term or category.' : 'Items added here will appear in this list.'}
          </p>
        </div>
      )}
      {form && (
        <MobileItemForm
          item={form === 'add' ? undefined : form}
          onClose={() => setForm(null)}
          onSaved={() => void loadItems(query)}
        />
      )}
    </>
  );
}
