interface ItemsHeaderProps {
  count: number;
}

/** "INVENTORY ITEMS" title and the number of items shown. */
export function ItemsHeader({ count }: ItemsHeaderProps) {
  return (
    <header className="flex flex-col">
      <h1 className="type-page-title">INVENTORY ITEMS</h1>
      <p className="mt-1 type-subtitle tabular-nums">
        {count} {count === 1 ? 'item' : 'items'} found
      </p>
    </header>
  );
}
