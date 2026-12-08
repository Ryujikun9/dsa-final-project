import { useState } from 'react';
import weatherPhoto from '../../../assets/dashboard/weather-photo.jpg';
import { NEWS_SLIDES } from '../../../data/dashboard';
import { ROUTES } from '../../../routes';
import { CarouselArrow } from '../../../components/CarouselArrow';
import { useWeather } from '../weatherStore';
import { NewsSlide } from './NewsSlide';
import { WeatherSlide } from './WeatherSlide';

/**
 * Weather and news carousel (Figma: Group 36, variants Default / Variant2 / Variant3).
 * Arrows switch slides as local state; the weather slide opens During Typhoon.
 */
interface WeatherCardProps {
  /** Where the weather slide leads. Defaults to the public During Typhoon panel. */
  weatherTo?: string;
  /** Height class. Defaults to the public dashboard banner height. */
  heightClass?: string;
}

export function WeatherCard({ weatherTo = ROUTES.dashboardDuringTyphoon, heightClass = 'h-weather-banner' }: WeatherCardProps) {
  const slideCount = NEWS_SLIDES.length + 1;
  const [index, setIndex] = useState(0);
  const { reading } = useWeather();
  const step = (delta: number) => setIndex((current) => (current + delta + slideCount) % slideCount);

  const news = index === 0 ? undefined : NEWS_SLIDES[index - 1];
  const background = news ? news.image : weatherPhoto;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Weather and news"
      className={`relative ${heightClass} overflow-hidden rounded-card border border-black/4 shadow-card`}
    >
      <img src={background} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-navy/44 via-navy/40 via-45% to-navy/72" />
      <div className="relative flex h-full">
        {news ? <NewsSlide slide={news} /> : <WeatherSlide weather={reading} to={weatherTo} />}
      </div>
      <CarouselArrow direction="previous" onClick={() => step(-1)} className="absolute top-1/2 left-2.75 -translate-y-1/2" />
      <CarouselArrow direction="next" onClick={() => step(1)} className="absolute top-1/2 right-2.5 -translate-y-1/2" />
    </section>
  );
}
