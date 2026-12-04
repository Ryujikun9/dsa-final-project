import { Link } from 'react-router';
import type { InfoTab as InfoTabData } from '../../../types/infoCenter';

interface InfoCenterTabProps {
  tab: InfoTabData;
  to: string;
  current: boolean;
}

/** One topic tab. The current tab is plain text with an underline and has no action. */
export function InfoCenterTab({ tab, to, current }: InfoCenterTabProps) {
  const content = (
    <>
      <img src={tab.icon} alt="" className={`shrink-0 ${tab.iconClass}`} />
      <span className="text-nav leading-4.5 font-semibold text-ink">{tab.label}</span>
      {current && <span className="absolute inset-x-0 -bottom-px h-0.75 bg-ink" />}
    </>
  );
  const className = 'relative flex h-full flex-1 items-center justify-center gap-2';

  return current ? (
    <span aria-current="page" className={className}>
      {content}
    </span>
  ) : (
    <Link to={to} className={`${className} transition-colors hover:bg-black/4`}>
      {content}
    </Link>
  );
}
