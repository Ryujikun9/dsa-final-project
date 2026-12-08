import { Link } from 'react-router';
import playIcon from '../../../assets/info-center/play.svg';
import { FIRST_AID_ICONS } from '../../../data/informationCenter';
import { firstAidPath, type FirstAidId } from '../../../routes';
import type { FirstAidContent } from '../../../types/infoCenter';
import { useWithBase } from '../../../lib/routeBase';

interface FirstAidButtonProps {
  procedure: Pick<FirstAidContent, 'slug' | 'title'>;
}

/** Navy row that opens a first-aid procedure. Procedures added later without an icon leave the icon slot empty. */
export function FirstAidButton({ procedure }: FirstAidButtonProps) {
  const withBase = useWithBase();
  const icon = FIRST_AID_ICONS[procedure.slug as FirstAidId] as (typeof FIRST_AID_ICONS)[FirstAidId] | undefined;
  return (
    <Link
      to={withBase(firstAidPath(procedure.slug))}
      className="flex h-aid-button items-center rounded-aid bg-navy pr-5.25 pl-6 shadow-raised transition-transform hover:scale-[1.01]"
    >
      <span className="flex w-13 shrink-0">{icon && <img src={icon.icon} alt="" className={icon.iconClass} />}</span>
      <span className="ml-6 flex-1 font-display text-base leading-none font-extrabold tracking-heading text-white uppercase">
        {procedure.title}
      </span>
      <img src={playIcon} alt="" className="h-5.75 w-4.25" />
    </Link>
  );
}
