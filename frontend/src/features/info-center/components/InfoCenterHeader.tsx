import { Link, useMatch } from 'react-router';
import { ROUTES } from '../../../routes';
import { useWithBase } from '../../../lib/routeBase';
import { GuideDropdown } from './GuideDropdown';

/**
 * Information Center page header (Figma header 2251:7144): title and subtitle on the left,
 * Overview and the Disaster Guidelines dropdown on the right. Overview is underlined on the
 * dashboard and its first-aid pop-ups; the dropdown is outlined on a guide page.
 */
export function InfoCenterHeader() {
  const withBase = useWithBase();
  const topic = useMatch(withBase(`${ROUTES.infoCenter}/:topic`))?.params.topic;
  const onGuide = topic !== undefined && topic !== 'first-aid';

  return (
    <header className="relative z-20 flex h-info-header shrink-0 items-center bg-white pr-5.25 pl-8 shadow-header">
      <div>
        <h1 className="font-heading text-2xl leading-8 font-semibold text-ink uppercase">Information Center</h1>
        <p className="font-heading text-label leading-5 text-page-subtitle">
          Barangay 1, Bacacay City Disaster Risk Reduction &amp; Management
        </p>
      </div>
      <nav aria-label="Information Center" className="ml-auto flex items-center gap-7.5">
        <Link
          to={withBase(ROUTES.infoCenter)}
          aria-current={onGuide ? undefined : 'page'}
          className="relative flex h-15 w-36.25 items-center justify-center rounded-lg font-heading text-nav leading-4.5 font-medium text-ink transition-colors hover:bg-surface/60"
        >
          Overview
          {!onGuide && <span className="absolute -inset-x-3.75 -bottom-4.5 h-0.75 bg-ink" />}
        </Link>
        <GuideDropdown current={onGuide ? topic : undefined} />
      </nav>
    </header>
  );
}
