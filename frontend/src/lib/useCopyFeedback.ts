import { useCallback, useEffect, useRef, useState } from 'react';

/** How long a Copy button shows its "Copied" look after a press. */
const COPIED_MS = 2000;

/**
 * Copies text and reports `copied` for a short while, so a Copy button can show it was pressed.
 * Every press copies again and restarts the timer.
 */
export function useCopyFeedback(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(() => {
    // The look changes even if the browser blocks the clipboard (e.g. over plain http).
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  }, [text]);

  return { copied, copy };
}
