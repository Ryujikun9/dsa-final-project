import { useEffect, type ReactNode } from 'react';

interface MobileFormScreenProps {
  titleId: string;
  /** Shown at the top right, e.g. the Add bundle X. */
  closeButton?: ReactNode;
  children: ReactNode;
  /** Cancel and the main button, pinned to the bottom. */
  footer: ReactNode;
  onClose: () => void;
}

/**
 * Full-screen form under the app bar (Figma Mobile · Add item / Edit item / Add bundle):
 * the fields scroll, and Cancel plus the main button stay pinned at the bottom. Escape closes it.
 */
export function MobileFormScreen({ titleId, closeButton, children, footer, onClose }: MobileFormScreenProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="fixed inset-x-0 top-mobile-bar bottom-0 z-30 flex flex-col bg-inv-page">
      <div className="relative flex flex-1 flex-col gap-4 overflow-y-auto px-4 pt-6 pb-6">
        {closeButton}
        {children}
      </div>
      <div className="flex shrink-0 gap-2.5 border-t border-mobile-tab-border bg-white px-4 pt-4 pb-4">{footer}</div>
    </div>
  );
}

/** Cancel (outlined) and main (navy) footer buttons. */
export function MobileFormButtons({ submitLabel, onCancel, onSubmit }: { submitLabel: string; onCancel: () => void; onSubmit: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        className="h-11 min-w-0 flex-1 basis-0 cursor-pointer rounded-card border border-mobile-tab-border bg-white text-inv-base font-semibold text-inv-ink hover:bg-inv-page"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSubmit}
        className="h-11 min-w-0 flex-1 basis-0 cursor-pointer rounded-card bg-navy text-inv-base font-semibold text-white hover:brightness-125"
      >
        {submitLabel}
      </button>
    </>
  );
}
