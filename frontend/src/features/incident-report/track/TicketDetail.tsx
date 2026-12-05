interface TicketDetailProps {
  label: string;
  value: string;
  /** Colour and weight of the value, which differ per column in Figma. */
  valueClass: string;
  className?: string;
}

/** Small caption with a value under it, in the bottom row of a ticket card. */
export function TicketDetail({ label, value, valueClass, className = '' }: TicketDetailProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-label text-placeholder">{label}</span>
      <span className={`max-w-58 text-base leading-tight ${valueClass}`}>{value}</span>
    </div>
  );
}
