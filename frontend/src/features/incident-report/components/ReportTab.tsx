import { Link } from 'react-router';

interface ReportTabProps {
  to: string;
  current: boolean;
  icon: string;
  iconClass: string;
  gapClass: string;
  children: string;
}

/** One header tab. The current tab is plain text with an underline; the other is a link. */
export function ReportTab({ to, current, icon, iconClass, gapClass, children }: ReportTabProps) {
  const content = (
    <>
      <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
      <span className="text-step-title font-bold text-navy">{children}</span>
      {current && <span className="absolute -bottom-px left-1/2 h-0.5 w-50 -translate-x-1/2 bg-navy" />}
    </>
  );
  const className = `relative flex h-full items-center ${gapClass}`;

  return current ? (
    <span aria-current="page" className={className}>
      {content}
    </span>
  ) : (
    <Link to={to} className={`${className} opacity-90 hover:opacity-100`}>
      {content}
    </Link>
  );
}
