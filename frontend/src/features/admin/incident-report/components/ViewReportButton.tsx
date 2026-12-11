/** Dark "View Report" button at the bottom right of an admin ticket card (Figma 1503:9204). */
export function ViewReportButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-14.5 w-53.75 cursor-pointer items-center justify-center rounded-card border border-chip-border bg-ink text-card-title font-bold text-white shadow-raised transition hover:bg-navy"
    >
      View Report
    </button>
  );
}
