import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import caretIcon from '../../../assets/info-center/dropdown-caret.svg';
import { GUIDE_MENU } from '../../../data/informationCenter';
import { infoGuidePath } from '../../../routes';
import { useWithBase } from '../../../lib/routeBase';

interface GuideDropdownProps {
  /** Topic of the guide on screen, if any: outlines the button and highlights that row. */
  current?: string;
}

/**
 * Disaster Guidelines dropdown (Figma drop-down menu: default, Variant3, drop).
 * Opens a list of the six guides; outside clicks, Escape and choosing a guide close it.
 */
export function GuideDropdown({ current }: GuideDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const withBase = useWithBase();

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const outlined = open || current !== undefined;

  return (
    <div ref={ref} className="relative w-guide-dropdown">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="guide-menu"
        onClick={() => setOpen((value) => !value)}
        className={`flex h-15 w-full cursor-pointer items-center justify-between rounded-lg bg-white pr-6.5 pl-7.75 font-heading text-nav leading-4.5 font-medium text-ink transition-colors hover:bg-surface/60 ${
          outlined ? (open ? 'border border-ink' : 'border-2 border-ink') : ''
        }`}
      >
        Disaster Guidelines
        <img src={caretIcon} alt="" className={`h-3.75 w-2.5 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <ul
          id="guide-menu"
          className="absolute inset-x-0 top-full mt-1.5 overflow-hidden rounded-[10px] border border-ink bg-white px-2.25 py-1.5"
        >
          {GUIDE_MENU.map((item) => {
            const isCurrent = item.key === current;
            return (
              <li key={item.key}>
                <Link
                  to={withBase(infoGuidePath(item.key))}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex h-14.75 items-center gap-3 rounded-md px-5 font-heading text-nav leading-4.5 font-medium text-ink transition-colors ${
                    isCurrent ? 'bg-surface' : 'hover:bg-surface/60'
                  }`}
                >
                  <span className="flex w-9 shrink-0 justify-center">
                    <img src={item.icon} alt="" className="max-h-9 w-auto" />
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
