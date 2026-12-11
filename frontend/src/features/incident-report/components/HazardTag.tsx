interface HazardTagProps {
  label: string;
  selected?: boolean;
  onClick: () => void;
}

/** Category-matched tag on step 03.3; clicking it inserts the text into the description. */
export function HazardTag({ label, selected = false, onClick }: HazardTagProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex h-10.25 cursor-pointer items-center gap-2.5 rounded-pill border px-5 text-label whitespace-nowrap transition ${
        selected ? 'border-primary bg-primary/10 text-primary' : 'border-field-border bg-white text-black hover:border-primary/60'
      }`}
    >
      <span aria-hidden="true">{selected ? '✓' : '+'}</span>
      {label}
    </button>
  );
}
