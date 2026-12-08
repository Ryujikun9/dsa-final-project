import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import plusIcon from '../../../assets/admin/inventory/add.svg';
import exportIcon from '../../../assets/admin/inventory/export-navy.svg';
import filterIcon from '../../../assets/admin/inventory/filter-navy.svg';
import emptyIcon from '../../../assets/admin/dashboard/food-pack.svg';
import searchIcon from '../../../assets/records/search.svg';
import {
  INVENTORY_ITEMS,
  ITEM_CATEGORY_CHIPS,
  ITEMS_UPDATED_LABEL,
  type InventoryItem,
  type ItemCategoryFilter,
} from '../../../data/admin/inventory';
import { ADMIN_ROUTES } from '../../../routes';
import { MobileItemCard } from './components/MobileItemCard';
import { MobileItemForm } from './components/MobileItemForm';
import { MobileScreenHeading } from './components/MobileScreenHeading';

const TOOL = 'flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-card border border-mobile-tab-border bg-white px-2.5 text-inv-sm font-semibold text-navy';

function readCategory(value: string | null): ItemCategoryFilter {
  return ITEM_CATEGORY_CHIPS.find((chip) => chip.key === value)?.key ?? 'all';
}

/**
 * Inventory - Items on mobile (Figma Mobile · Items / All 1733:18125, Food & Water 1733:18412,
 * Medical 1733:18537, Rescue Gear 1733:18620, Others 1733:18703). ?category= picks the chip, like desktop.
 * Add and Edit Details open the full-screen item form.
 */
export function MobileInventoryItemsPage() {
  const [params] = useSearchParams();
  const category = readCategory(params.get('category'));
  const [query, setQuery] = useState('');
  /** null: closed. 'add': Add new item. An item: Edit item. */
  const [form, setForm] = useState<'add' | InventoryItem | null>(null);
  const q = query.trim().toLowerCase();
  const items = INVENTORY_ITEMS.filter(
    (item) =>
      (category === 'all' || item.category === category) &&
      (!q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q)),
  );
  const categoryLabel = ITEM_CATEGORY_CHIPS.find((chip) => chip.key === category)?.label ?? '';
  const handleTool = () => {
    // TODO(unconnected): Filter & Sort and Export CSV have no design or action yet, same as desktop.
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
          <button type="button" onClick={handleTool} className={TOOL}>
            <img src={filterIcon} alt="" className="h-3.25 w-4" />
            Filter &amp; Sort
          </button>
          <button type="button" onClick={handleTool} className={TOOL}>
            <img src={exportIcon} alt="" className="h-3.5 w-4" />
            Export CSV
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
      <p className="flex items-center gap-1">
        <span className="flex-1 text-inv-xs font-semibold text-inv-ink">
          {items.length} {items.length === 1 ? 'item' : 'items'} found
        </span>
        <span className="text-inv-2xs font-medium text-mobile-tab-text">{ITEMS_UPDATED_LABEL}</span>
      </p>
      {items.length > 0 ? (
        <ul className="flex flex-col gap-2.25">
          {items.map((item) => (
            <li key={item.id}>
              <MobileItemCard item={item} onEdit={() => setForm(item)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-1.5 rounded-[14px] border border-mobile-tab-border bg-white px-4 py-6 text-center">
          <img src={emptyIcon} alt="" className="h-5 w-5.5" />
          <p className="mt-1 text-inv-name font-bold text-inv-ink">{q ? 'No matching items' : `No items in ${categoryLabel}`}</p>
          <p className="text-inv-sm text-mobile-tab-text">
            {q ? 'Try another name or SKU.' : 'Choose another category to view inventory.'}
          </p>
        </div>
      )}
      {form && <MobileItemForm item={form === 'add' ? undefined : form} onClose={() => setForm(null)} />}
    </>
  );
}
