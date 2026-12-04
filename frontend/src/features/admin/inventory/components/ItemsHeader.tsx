interface ItemsHeaderProps {
  count: number;
}

/** "INVENTORY ITEMS" title and the number of items shown. */
export function ItemsHeader({ count }: ItemsHeaderProps) {
  return (
    <header className="flex flex-col">
      <h1 className="text-page-title leading-none font-bold text-legend-ink">INVENTORY ITEMS</h1>
      <p className="mt-1.5 pl-7.5 text-reference leading-tight font-semibold text-black/68">
        {count} {count === 1 ? 'item' : 'items'} found
      </p>
    </header>
  );
}
