/** Light outlined chip with the incident category. */
export function TicketCategoryChip({ label }: { label: string }) {
  return (
    <span className="flex h-7.75 w-29.75 items-center justify-center rounded-card border border-chip-border bg-card text-button font-semibold text-ticket-ink shadow-raised">
      {label}
    </span>
  );
}
