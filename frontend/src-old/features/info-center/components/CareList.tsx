import type { CareItem } from '../../../types/infoCenter';

interface CareListProps {
  items: readonly CareItem[];
  /** Bold the lead phrase (first-aid panels). The Educational Facts DON'Ts keep it plain. */
  boldLabels?: boolean;
}

/** Bulleted first-aid advice with a lead phrase on each item. */
export function CareList({ items, boldLabels = true }: CareListProps) {
  return (
    <ul className="list-disc pl-6 text-advice font-medium text-ink">
      {items.map((item) => (
        <li key={item.label}>
          {boldLabels ? <strong className="font-bold">{item.label}:</strong> : `${item.label}:`} {item.text}
        </li>
      ))}
    </ul>
  );
}
