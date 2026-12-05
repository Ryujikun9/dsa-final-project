import type { CareItem } from '../../../types/infoCenter';

interface CareListProps {
  items: readonly CareItem[];
}

/** Bulleted first-aid advice with a bold lead phrase on each item. */
export function CareList({ items }: CareListProps) {
  return (
    <ul className="list-disc pl-6 text-advice font-medium text-ink">
      {items.map((item) => (
        <li key={item.label}>
          <strong className="font-bold">{item.label}:</strong> {item.text}
        </li>
      ))}
    </ul>
  );
}
