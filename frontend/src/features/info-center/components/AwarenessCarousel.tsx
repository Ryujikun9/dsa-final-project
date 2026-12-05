import { AWARENESS_FACTS } from '../../../data/informationCenter';
import { useCarousel } from '../../../lib/useCarousel';
import { AwarenessFactSlide } from './AwarenessFactSlide';
import { AwarenessTitleSlide } from './AwarenessTitleSlide';
import { SlideFrame } from './SlideFrame';

interface AwarenessCarouselProps {
  className?: string;
}

/** Disaster Awareness carousel (Rectangle 84): a title slide, then one slide per fact. */
export function AwarenessCarousel({ className = '' }: AwarenessCarouselProps) {
  const { index, previous, next } = useCarousel(AWARENESS_FACTS.length + 1);
  const fact = index === 0 ? undefined : AWARENESS_FACTS[index - 1];

  return (
    <SlideFrame label="Disaster awareness facts" onPrevious={previous} onNext={next} className={`rounded-info ${className}`}>
      {fact ? <AwarenessFactSlide fact={fact} /> : <AwarenessTitleSlide />}
    </SlideFrame>
  );
}
