import { CopyButton } from '../../../components/CopyButton';
import { Tile } from '../../../components/Tile';

interface HotlineNumberPillProps {
  number: string;
}

/** Navy pill with a hotline number and a copy icon. */
export function HotlineNumberPill({ number }: HotlineNumberPillProps) {
  return (
    <Tile tone="navy" className="h-hotline-pill justify-between pr-3.5 pl-6.5">
      <span className="font-display text-base leading-none font-extrabold tracking-heading">{number}</span>
      <CopyButton label={number} text={number} tone="dark" />
    </Tile>
  );
}
