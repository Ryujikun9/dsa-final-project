interface LoadStatusProps {
  /** What is being loaded, e.g. "the checklist". */
  what: string;
  error?: Error;
  className?: string;
}

/** Message shown in place of backend content while it loads or when the request fails. */
export function LoadStatus({ what, error, className = '' }: LoadStatusProps) {
  return error ? (
    <p role="alert" className={`text-sm font-medium text-ink ${className}`}>
      Couldn’t load {what}. Check that the backend is running, then refresh.
    </p>
  ) : (
    <p role="status" className={`text-sm font-medium text-ink ${className}`}>
      Loading {what}…
    </p>
  );
}
