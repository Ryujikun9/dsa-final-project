/** Green "YES — CDRRMO" pill; grey when authorities were not notified. */
export function AuthoritiesPill({ label }: { label: string | null }) {
  const notified = label !== null;
  return (
    <span
      className={`flex h-9.25 w-fit min-w-50.25 items-center gap-3.75 rounded-pill px-5.25 text-base font-black shadow-raised ${
        notified ? 'bg-status-resolved text-notified-ink' : 'bg-review-meta text-review-pill-ink'
      }`}
    >
      <span className={`size-3.75 shrink-0 rounded-full ${notified ? 'bg-notified-dot' : 'bg-review-label'}`} />
      {label ?? 'NOT NOTIFIED'}
    </span>
  );
}
