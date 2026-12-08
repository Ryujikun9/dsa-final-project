const SIZES = {
  /** Ticket card (Track Status). */
  ticket: 'h-7.75 w-29.75 rounded-card text-button',
  /** Admin View report panel header (Figma 1571:11723). */
  review: 'h-10 w-31.75 rounded-search text-xl',
} as const;

/** Light outlined chip with the incident category. */
export function TicketCategoryChip({ label, size = 'ticket' }: { label: string; size?: keyof typeof SIZES }) {
  return (
    <span
      className={`flex items-center justify-center border border-chip-border bg-card font-semibold text-ticket-ink shadow-raised ${SIZES[size]}`}
    >
      {label}
    </span>
  );
}
