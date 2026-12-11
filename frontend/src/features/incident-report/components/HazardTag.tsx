interface HazardTagProps {
  label: string;
  selected?: boolean;
  onToggle?: () => void;
}

/** Quick-select hazard tag button on step 03.3. */
export function HazardTag({ label, selected = false, onToggle }: HazardTagProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`flex h-10.25 w-hazard-tag cursor-pointer items-center justify-center rounded-search border text-label font-extrabold shadow-raised transition ${
        selected
          ? 'border-primary bg-primary text-white'
          : 'border-outline bg-white text-black hover:border-primary/60'
      }`}
    >
      {selected ? '✓ ' : '+ '}
      {label}
    </button>
  );
}
