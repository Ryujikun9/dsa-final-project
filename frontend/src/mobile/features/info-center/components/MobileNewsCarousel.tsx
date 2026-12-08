import { WEATHER_UPDATES } from '../../../../data/informationCenter';
import { MobileSwipeCarousel } from './MobileSwipeCarousel';

/** Weather update carousel (Figma news/mobile 1661:14415): same slides and photos as desktop. */
export function MobileNewsCarousel() {
  const slides = WEATHER_UPDATES.map((slide) => ({
    key: slide.id,
    content: (
      <>
        <img src={slide.image} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-mobile-news-from from-12% to-mobile-news-to opacity-60" />
        <div className="relative flex flex-col pt-10.5 pr-14 pl-13.5">
          <p className="text-mobile-news-label font-light text-white">{slide.label}</p>
          <p className="mt-2.75 pl-1 font-display text-base leading-8.75 font-bold text-slide-ink underline">
            {slide.headline}
          </p>
        </div>
      </>
    ),
  }));

  return <MobileSwipeCarousel label="Weather updates" className="h-mobile-news" slides={slides} />;
}
