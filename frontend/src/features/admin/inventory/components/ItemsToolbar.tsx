import addIcon from '../../../../assets/admin/inventory/add.svg';
import exportIcon from '../../../../assets/admin/inventory/export.svg';
import filterIcon from '../../../../assets/admin/inventory/filter.svg';
import { SearchInput } from '../../../../components/SearchInput';
import { downloadInventoryExcel } from '../../../../services/inventoryApi';
import { ToolbarButton } from './ToolbarButton';

export type ItemSortMode = 'default' | 'name' | 'qty-asc' | 'qty-desc' | 'exp-asc';

const SORT_LABELS: Record<ItemSortMode, string> = {
  default: 'Filter & Sort',
  name: 'Sort: Name A–Z',
  'qty-asc': 'Sort: Qty Low–High',
  'qty-desc': 'Sort: Qty High–Low',
  'exp-asc': 'Sort: Exp. Date',
};

interface ItemsToolbarProps {
  /** Opens the Add new item popup. */
  onAdd: () => void;
  /** Live search query callback (Trie prefix search). */
  onSearch: (query: string) => void;
  /** Cycles sort mode. */
  sortMode: ItemSortMode;
  onCycleSort: () => void;
}

/** Search bar plus Filter & Sort, Export CSV and Add. */
export function ItemsToolbar({ onAdd, onSearch, sortMode, onCycleSort }: ItemsToolbarProps) {
  return (
    <div className="flex items-center justify-between">
      <SearchInput
        variant="pill"
        label="Search items"
        placeholder="Search items (e.g., Family Food Pack, Trauma Kit, SKU-104)..."
        onSearch={onSearch}
      />
      <div className="flex items-center gap-1.5">
        <ToolbarButton
          label={SORT_LABELS[sortMode]}
          icon={filterIcon}
          iconClass="h-5 w-6.25"
          onClick={onCycleSort}
        />
        <ToolbarButton
          label="Export Excel"
          icon={exportIcon}
          iconClass="h-6.25 w-7.25"
          onClick={downloadInventoryExcel}
          className="pl-3"
        />
        <ToolbarButton label="Add" icon={addIcon} iconClass="h-5.5 w-4.75" onClick={onAdd} className="text-body" />
      </div>
    </div>
  );
}
