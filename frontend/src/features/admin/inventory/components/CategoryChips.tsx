import { Link } from 'react-router';
import { ITEM_CATEGORY_CHIPS, type ItemCategoryFilter } from '../../../../data/admin/inventory';

interface CategoryChipsProps {
  active: ItemCategoryFilter;
}

/** Category filter chips. Each is a link to ?category=…; "All" clears the filter. */
export function CategoryChips({ active }: CategoryChipsProps) {
  return (
    <nav aria-label="Item categories" className="flex gap-2.25 pl-2">
      {ITEM_CATEGORY_CHIPS.map((chip) => {
        const isActive = chip.key === active;
        return (
          <Link
            key={chip.key}
            to={chip.key === 'all' ? '?' : `?category=${chip.key}`}
            aria-current={isActive ? 'page' : undefined}
            className={`flex h-7 items-center rounded-info px-5.5 text-label whitespace-nowrap text-white ${isActive ? 'bg-navy' : 'bg-ink-soft hover:bg-navy/80'}`}
          >
            {chip.label}
          </Link>
        );
      })}
    </nav>
  );
}
