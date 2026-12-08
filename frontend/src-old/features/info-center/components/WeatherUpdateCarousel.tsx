import { WEATHER_UPDATES } from '../../../data/informationCenter';
import { useApi } from '../../../lib/useApi';
import { useCarousel } from '../../../lib/useCarousel';
import { INFO_CENTER_API } from '../../../services/infoCenterApi';
import type { NewsAdvisory } from '../../../types/infoCenter';
import { SlideFrame } from './SlideFrame';

const updatedAt = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' });

function formatUpdated(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : updatedAt.format(date);
}

/**
 * Weather Update carousel (Rectangle 82). One slide per category (weather, volcano, tropical cyclone),
 * each showing the newest item the backend scraped for it. The headline links to the original advisory.
 */
export function WeatherUpdateCarousel() {
  const { index, previous, next } = useCarousel(WEATHER_UPDATES.length);
  const { data: news, error } = useApi<NewsAdvisory[]>(INFO_CENTER_API.news);
  const slide = WEATHER_UPDATES[index];
  // Items keep the scraper's order, so the first match is the newest for that source.
  const item = news?.find((advisory) => advisory.category === slide.category);
  const updated = item ? formatUpdated(item.publishedAt) : '';
  const headline = item ? (slide.headline === 'summary' && item.summary) || item.title : '';

  let message: string | undefined;
  if (error) message = 'Couldn’t load the latest updates. Check that the backend is running.';
  else if (!news) message = 'Loading the latest updates…';
  else if (!item) message = 'No new advisories right now.';

  return (
    <SlideFrame label="Weather updates" onPrevious={previous} onNext={next} className="rounded-slide">
      <img src={slide.image} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-slide-from from-12% to-slide-to opacity-75" />
      <div className="relative flex h-full flex-col justify-center gap-3 pt-7 pr-28 pl-25">
        <p className="text-nav leading-6 font-light text-white">{slide.label}</p>
        {item ? (
          <>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="line-clamp-3 max-w-130 font-display text-slide-headline font-bold text-slide-ink underline hover:text-white"
            >
              {headline}
            </a>
            <p className="text-xs text-slide-ink">
              {item.source}
              {updated && ` · Updated ${updated}`}
            </p>
          </>
        ) : (
          <p role={error ? 'alert' : 'status'} className="max-w-130 font-display text-xl font-bold text-slide-ink">
            {message}
          </p>
        )}
      </div>
    </SlideFrame>
  );
}
