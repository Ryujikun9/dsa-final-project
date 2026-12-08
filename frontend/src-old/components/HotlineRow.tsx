import type { Hotline } from '../types/dashboard';
import { CopyButton } from './CopyButton';
import { Tile } from './Tile';

interface HotlineRowProps {
  hotline: Hotline;
  tone: 'navy' | 'inset';
}

/** Hotline row with name, number and a copy button. */
export function HotlineRow({ hotline, tone }: HotlineRowProps) {
  const isNavy = tone === 'navy';
  return (
    <Tile tone={tone} className="h-hotline justify-between pr-3.75 pl-3.25">
      <div className="flex flex-col">
        <span className={`text-sm leading-tight font-bold ${isNavy ? 'text-white' : 'text-ink'}`}>{hotline.name}</span>
        <span className={`text-sm leading-tight ${isNavy ? 'text-surface' : 'text-muted'}`}>{hotline.phone}</span>
      </div>
      <CopyButton label={hotline.name} text={hotline.phone} tone={isNavy ? 'dark' : 'light'} />
    </Tile>
  );
}
