import { useCarousel } from '../../../lib/useCarousel';
import { useWeatherUpdates } from '../useWeatherUpdates';
import { HeadlineText } from './HeadlineText';
import { SlideFrame } from './SlideFrame';

/** Weather Update carousel (Rectangle 82): the scraped PAGASA / PHIVOLCS updates, one per slide. */
export function WeatherUpdateCarousel() {
  const slides = useWeatherUpdates();
  const { index, previous, next } = useCarousel(slides.length);
  // The slide count can change when the scraped news arrives.
  const slide = slides[index % slides.length];

  return (
    <SlideFrame label="Weather updates" onPrevious={previous} onNext={next} className="rounded-slide">
      <img src={slide.image} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-slide-from from-12% to-slide-to opacity-75" />
      <div className="relative flex h-full flex-col justify-center gap-3 pt-7 pr-28 pl-25">
        <p className="text-nav leading-6 font-light text-white">{slide.label}</p>
        <p className="max-w-130 font-display text-slide-headline font-bold text-slide-ink underline">
          <HeadlineText slide={slide} />
        </p>
      </div>
    </SlideFrame>
  );
}
