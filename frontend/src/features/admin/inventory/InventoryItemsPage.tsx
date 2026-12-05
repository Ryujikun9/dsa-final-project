import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { INVENTORY_ITEMS, ITEM_CATEGORY_CHIPS, type InventoryItem, type ItemCategoryFilter } from '../../../data/admin/inventory';
import { CategoryChips } from './components/CategoryChips';
import { ItemFormModal } from './components/ItemFormModal';
import { ItemRow } from './components/ItemRow';
import { ItemsHeader } from './components/ItemsHeader';
import { ItemsTableHeader } from './components/ItemsTableHeader';
import { ItemsToolbar } from './components/ItemsToolbar';

function readCategory(value: string | null): ItemCategoryFilter {
  return ITEM_CATEGORY_CHIPS.find((chip) => chip.key === value)?.key ?? 'all';
}

/**
 * Inventory - Items tab (Figma 895:17836 All, 895:17983 Food & Water).
 * ?category=food|medical|rescue|other filters the mock list; no param shows all.
 */
export function InventoryItemsPage() {
  const [params] = useSearchParams();
  const category = readCategory(params.get('category'));
  /** null: closed. 'add': Add new item. An item: Edit item for that row. */
  const [form, setForm] = useState<'add' | InventoryItem | null>(null);
  const items = category === 'all' ? INVENTORY_ITEMS : INVENTORY_ITEMS.filter((item) => item.category === category);

  return (
    <div className="flex flex-col px-19.75 pt-11.5 pb-8">
      <ItemsHeader count={items.length} />
      <div className="mt-1.75">
        <ItemsToolbar onAdd={() => setForm('add')} />
      </div>
      <div className="mt-6.25">
        <CategoryChips active={category} />
      </div>
      <div className="mt-6">
        <ItemsTableHeader />
      </div>
      <ul className="flex flex-col gap-5.75">
        {items.map((item) => (
          <li key={item.id}>
            <ItemRow item={item} onEdit={() => setForm(item)} />
          </li>
        ))}
      </ul>
      {form && <ItemFormModal item={form === 'add' ? undefined : form} onClose={() => setForm(null)} />}
    </div>
  );
}
