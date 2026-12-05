interface ReferenceNumberBoxProps {
  label: string;
  value: string;
}

/** Grey box with a small caption and a large blue number. */
export function ReferenceNumberBox({ label, value }: ReferenceNumberBoxProps) {
  return (
    <div className="flex h-24.75 flex-col items-center justify-center gap-1.5 rounded-box border border-panel-grey bg-card/72 font-display">
      <span className="text-caption text-navy">{label}</span>
      <span className="text-reference text-primary">{value}</span>
    </div>
  );
}
