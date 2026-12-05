import { WEATHER_UPDATES } from '../../../data/informationCenter';
import { useCarousel } from '../../../lib/useCarousel';
import { SlideFrame } from './SlideFrame';

/** Weather Update carousel (Rectangle 82). Arrows switch between the static variants. */
export function WeatherUpdateCarousel() {
  const { index, previous, next } = useCarousel(WEATHER_UPDATES.length);
  const slide = WEATHER_UPDATES[index];

  return (
    <SlideFrame label="Weather updates" onPrevious={previous} onNext={next} className="rounded-slide">
      <img src={slide.image} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-slide-from from-12% to-slide-to opacity-75" />
      <div className="relative flex h-full flex-col justify-center gap-3 pt-7 pr-28 pl-25">
        <p className="text-nav leading-6 font-light text-white">{slide.label}</p>
        <p className="max-w-130 font-display text-slide-headline font-bold text-slide-ink underline">{slide.headline}</p>
      </div>
    </SlideFrame>
  );
}
