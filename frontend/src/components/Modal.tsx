import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  /** Called on Escape. */
  onClose: () => void;
  /** id of the element that names the dialog. */
  labelledBy: string;
  /** Blur the screen underneath (Figma: 4px layer blur). The sidebar always stays sharp. */
  blurBackdrop?: boolean;
  /** Add the navy scrim used behind the first-aid panels. */
  tinted?: boolean;
  /** Let clicks outside the panel reach the screen underneath (its tabs and links keep working). */
  passThrough?: boolean;
  children: ReactNode;
}

/** Overlay over the current screen. The screen underneath stays mounted. */
export function Modal({ onClose, labelledBy, blurBackdrop = true, tinted = false, passThrough = false, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    const locked: { el: HTMLElement; overflow: string }[] = [];
    if (!passThrough) {
      const lock = (el: HTMLElement | null) => {
        if (!el) return;
        locked.push({ el, overflow: el.style.overflow });
        el.style.overflow = 'hidden';
      };
      lock(document.documentElement);
      lock(document.body);
      let parent = dialogRef.current?.parentElement?.parentElement ?? null;
      while (parent && parent !== document.body) {
        const style = window.getComputedStyle(parent);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          lock(parent);
        }
        parent = parent.parentElement;
      }
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      for (const entry of locked) {
        entry.el.style.overflow = entry.overflow;
      }
    };
  }, [onClose, passThrough]);

  const backdrop = [blurBackdrop && 'backdrop-blur-xs', tinted && 'bg-scrim', passThrough && 'pointer-events-none']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`absolute inset-0 z-20 flex items-center justify-center overflow-auto ${backdrop}`}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal={!passThrough}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className="pointer-events-auto outline-none"
      >
        {children}
      </div>
    </div>
  );
}
