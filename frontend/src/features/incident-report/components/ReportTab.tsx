import { Link } from 'react-router';

interface ReportTabProps {
  to: string;
  current: boolean;
  icon: string;
  gapClass: string;
  children: string;
}

/** One header tab (Figma: "+ New Report" / "Track Status"). The current tab is underlined; the other is a link. */
export function ReportTab({ to, current, icon, gapClass, children }: ReportTabProps) {
  const content = (
    <>
      <img src={icon} alt="" className="size-6.25 shrink-0 object-cover" />
      <span className="font-heading text-xl font-bold text-navy">{children}</span>
      {current && <span className="absolute -bottom-px left-1/2 h-0.5 w-30 -translate-x-1/2 bg-navy" />}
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
