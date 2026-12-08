const OPTIONS = [
  { value: true, text: 'YES', selected: 'bg-yes text-white' },
  { value: false, text: 'NO', selected: 'bg-ink-soft text-white' },
] as const;

/** YES / NO switch from Figma, showing the answer that frame displays (static for now). */
export function YesNoToggle({ value }: { value: boolean }) {
  return (
    <div className="flex h-12 w-38.5 shrink-0 gap-1 rounded-search bg-surface p-1.5 shadow-raised">
      {OPTIONS.map((option) => (
        <span
          key={option.text}
          className={`flex flex-1 items-center justify-center rounded-card text-base font-extrabold ${
            option.value === value ? `${option.selected} shadow-raised` : 'text-black'
          }`}
        >
          {option.text}
        </span>
      ))}
    </div>
  );
}
