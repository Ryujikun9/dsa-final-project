import { Link } from 'react-router';
import awarenessMap from '../../../../assets/info-center/awareness-map.jpg';
import ideaIcon from '../../../../assets/info-center/idea.svg';
import { AWARENESS_TITLE } from '../../../../data/informationCenter';
import { infoGuidePath } from '../../../../routes';
import { MOBILE_FACT_SLIDES } from '../../../data/infoCenter';
import { MobileSwipeCarousel } from './MobileSwipeCarousel';

/**
 * Disaster Awareness carousel (Figma carousel/educ 1661:14668): the title slide, then one
 * "Facts about …" slide per disaster. Each fact slide opens that disaster's guide.
 */
export function MobileFactsCarousel() {
  const slides = [
    {
      key: 'title',
      content: (
        <>
          <img src={awarenessMap} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-awareness-from from-23% to-awareness-to opacity-75" />
          <div className="relative flex flex-col items-center pt-3.75">
            <img src={ideaIcon} alt="" className="size-23.5" />
            <h2 className="-mt-0.5 px-4 text-center font-display text-base leading-8.75 font-bold text-slide-ink">
              {AWARENESS_TITLE}
            </h2>
          </div>
        </>
      ),
    },
    ...MOBILE_FACT_SLIDES.map((fact) => ({
      key: fact.topic,
      content: (
        <Link to={infoGuidePath(fact.topic)} className="relative flex size-full items-center justify-center">
          {fact.image && <img src={fact.image} alt="" className="absolute inset-0 size-full object-cover" />}
          <span className="absolute inset-0 bg-linear-to-b from-mobile-facts-from to-mobile-facts-to" />
          <span className="relative pb-2 text-base leading-8.75 font-bold text-white">{fact.title}</span>
        </Link>
      ),
    })),
  ];

  return <MobileSwipeCarousel label="Disaster awareness facts" className="h-mobile-facts" slides={slides} />;
}
