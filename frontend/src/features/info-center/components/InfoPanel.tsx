import type { ReactNode } from 'react';
import { CloseButton } from '../../../components/CloseButton';

interface InfoPanelProps {
  /** id for the heading, used by the dialog's aria-labelledby. */
  titleId: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** White 1089 × 783 Information Center pop-up with a title bar and close X (first aid, educational facts). */
export function InfoPanel({ titleId, title, onClose, children }: InfoPanelProps) {
  return (
    <article className="flex h-first-aid-modal-h w-first-aid-modal flex-col rounded-dialog bg-white shadow-dialog">
      <header className="flex h-19 shrink-0 items-center justify-between border-b border-ink pr-7.75 pl-10.25">
        <h2 id={titleId} className="font-display text-2xl font-extrabold text-ink uppercase">
          {title}
        </h2>
        <CloseButton label={`Close ${title}`} onClick={onClose} />
      </header>
      <div className="flex min-h-0 flex-1 px-6.75 pt-6 pb-6.5">{children}</div>
    </article>
  );
}
