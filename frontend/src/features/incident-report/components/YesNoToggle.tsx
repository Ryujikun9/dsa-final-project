const OPTIONS = [
  { value: true, text: 'YES', selected: 'bg-yes text-white' },
  { value: false, text: 'NO', selected: 'bg-ink-soft text-white' },
] as const;

interface YesNoToggleProps {
  value: boolean;
  onChange?: (value: boolean) => void;
}

/** Interactive YES / NO switch. */
export function YesNoToggle({ value, onChange }: YesNoToggleProps) {
  return (
    <div className="flex h-12 w-38.5 shrink-0 gap-1 rounded-search bg-surface p-1.5 shadow-raised" role="group" aria-label="Authorities notified">
      {OPTIONS.map((option) => (
        <button
          key={option.text}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange?.(option.value)}
          className={`flex flex-1 cursor-pointer items-center justify-center rounded-card text-base font-extrabold transition ${
            option.value === value ? `${option.selected} shadow-raised` : 'text-black hover:bg-white/70'
          }`}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
}
