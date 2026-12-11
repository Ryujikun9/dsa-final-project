import addIcon from '../../../../assets/admin/inventory/add.svg';
import archiveIcon from '../../../../assets/admin/inventory/archive.svg';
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
  /** Opens the Item Archive popup. */
  onArchive: () => void;
  /** Live search query callback (Trie prefix search). */
  onSearch: (query: string) => void;
  /** Cycles sort mode. */
  sortMode: ItemSortMode;
  onCycleSort: () => void;
}

/** Search bar plus Filter & Sort, Archive, Export Excel and Add (Figma 2370:6267). */
export function ItemsToolbar({ onAdd, onArchive, onSearch, sortMode, onCycleSort }: ItemsToolbarProps) {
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
        <ToolbarButton label="Archive" icon={archiveIcon} iconClass="size-6" onClick={onArchive} />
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
