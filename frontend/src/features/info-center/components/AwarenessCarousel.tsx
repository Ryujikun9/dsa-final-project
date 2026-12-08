import { useApi } from '../../../lib/useApi';
import { useCarousel } from '../../../lib/useCarousel';
import { INFO_CENTER_API } from '../../../services/infoCenterApi';
import type { AwarenessFact } from '../../../types/infoCenter';
import { AwarenessFactSlide } from './AwarenessFactSlide';
import { AwarenessTitleSlide } from './AwarenessTitleSlide';
import { SlideFrame } from './SlideFrame';

interface AwarenessCarouselProps {
  className?: string;
}

const NO_FACTS: readonly AwarenessFact[] = [];

/**
 * Disaster Awareness carousel (Rectangle 84): a title slide, then one slide per fact from the backend.
 * Until the facts load (or if they fail to), only the title slide is shown.
 */
export function AwarenessCarousel({ className = '' }: AwarenessCarouselProps) {
  const facts = useApi<AwarenessFact[]>(INFO_CENTER_API.awarenessFacts).data ?? NO_FACTS;
  const { index, previous, next } = useCarousel(facts.length + 1);
  const fact = index === 0 ? undefined : facts[index - 1];

  return (
    <SlideFrame label="Disaster awareness facts" onPrevious={previous} onNext={next} className={`rounded-info ${className}`}>
      {fact ? <AwarenessFactSlide fact={fact} /> : <AwarenessTitleSlide />}
    </SlideFrame>
  );
}
