import { useState } from 'react';
import { setReliefBannerActive, useReliefStatus } from '../../../../lib/reliefBanner';
import { CloseRegistrationConfirm } from './CloseRegistrationConfirm';

interface ReliefBannerToggleProps {
  /** Called after the switch changed on the server, so the page can reload its numbers. */
  onChanged?: () => void;
}

/**
 * "Activate Relief Goods Banner" (Figma 1921:22336). The dot is red while off and green while on.
 * On opens registration for the current batch (a new batch, with the next number, after a closed one).
 * Off closes registration and clears claimed records from the list. The state lives on the server.
 */
export function ReliefBannerToggle({ onChanged }: ReliefBannerToggleProps) {
  const status = useReliefStatus();
  const active = status?.open ?? false;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [confirming, setConfirming] = useState(false);

  const change = async () => {
    if (busy || !status) return;
    setConfirming(false);
    setBusy(true);
    setError(null);
    try {
      await setReliefBannerActive(!active);
      onChanged?.();
    } catch {
      setError("Couldn't change the banner. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const batchLabel = status ? `Batch ${String(status.batchNumber).padStart(2, '0')} · ${active ? 'Registration open' : 'Registration closed'}` : 'Loading…';

  return (
    <div className="relative flex flex-col items-end">
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-busy={busy}
        disabled={busy || !status}
        // Turning it off asks first (in the page); turning it on happens straight away.
        onClick={() => (active ? setConfirming((open) => !open) : void change())}
        className="relative flex h-13.5 w-93.25 shrink-0 cursor-pointer items-center justify-center rounded-[20px] bg-ink pl-7 text-card-title whitespace-nowrap font-bold text-white transition hover:brightness-125 disabled:cursor-wait disabled:opacity-70"
      >
        <span aria-hidden className={`absolute top-4 left-3.5 size-5.25 rounded-full transition-colors ${active ? 'bg-success' : 'bg-danger'}`} />
        <span>Activate Relief Goods Banner</span>
      </button>
      <span className="mt-1 pr-2 text-subtitle text-black/70">{batchLabel}</span>
      {confirming && status && (
        <CloseRegistrationConfirm
          batchLabel={`Batch ${String(status.batchNumber).padStart(2, '0')}`}
          onConfirm={() => void change()}
          onCancel={() => setConfirming(false)}
        />
      )}
      {error && (
        <span role="alert" className="pr-2 text-subtitle text-aq-high-title">
          {error}
        </span>
      )}
    </div>
  );
}
