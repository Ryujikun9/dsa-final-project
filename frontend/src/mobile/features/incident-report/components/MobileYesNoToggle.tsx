const OPTIONS = [
  { value: true, text: 'YES', selected: 'bg-yes text-white' },
  { value: false, text: 'NO', selected: 'bg-ink-soft text-white' },
] as const;

/** Small YES / NO switch, showing the answer the frame displays (static, like desktop). */
export function MobileYesNoToggle({ value }: { value: boolean }) {
  return (
    <div className="flex h-mobile-toggle-h w-mobile-toggle shrink-0 gap-0.5 rounded-pill bg-surface p-0.75 shadow-raised">
      {OPTIONS.map((option) => (
        <span
          key={option.text}
          className={`flex flex-1 items-center justify-center rounded-pill text-xs leading-none font-extrabold ${
            option.value === value ? `${option.selected} shadow-raised` : 'text-black'
          }`}
        >
          {option.text}
        </span>
      ))}
    </div>
  );
}
