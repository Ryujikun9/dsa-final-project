const BOX = 'flex h-13 items-center rounded-field border-[0.5px] border-black/17 bg-field-fill shadow-raised';

interface FieldBoxProps {
  /** Shown in bold; empty shows the placeholder instead. */
  value: string;
  placeholder?: string;
  /** Category / Status boxes: regular weight with a ▾ on the right. */
  select?: boolean;
  /** Bold, full-ink value (Add bundle's Bundle name / Description boxes). */
  strong?: boolean;
}

/** Display-only input box in the Add / Edit item popups (static UI, not typeable). */
export function FieldBox({ value, placeholder = '', select = false, strong = false }: FieldBoxProps) {
  if (select) {
    return (
      <div
        className={`${BOX} justify-between pr-5 text-base ${strong ? 'pl-5 font-bold text-legend-ink' : 'pl-6 text-legend-ink/80'}`}
      >
        {value}
        <span aria-hidden className={`text-2xs ${strong ? 'pr-2 text-navy' : 'text-legend-ink'}`}>
          ▾
        </span>
      </div>
    );
  }
  return (
    <div className={`${BOX} pl-5.25 text-base font-bold ${value ? 'text-legend-ink/80' : 'text-legend-ink/36'}`}>
      {value || placeholder}
    </div>
  );
}
