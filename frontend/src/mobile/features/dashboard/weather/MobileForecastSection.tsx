import reloadIcon from '../../../../assets/weather/reload.svg';
import { FORECAST_TABS, NEXT_THREE_DAYS, SEVEN_DAY_FORECAST } from '../../../../data/forecast';
import { MobileNextDayRow } from './MobileNextDayRow';
import { MobileSevenDayRow } from './MobileSevenDayRow';
import { MobileUnderlineTab } from './MobileUnderlineTab';

/** Forecast panel under the band (Figma Forecast panel 1510:7644), from the desktop forecast data. */
export function MobileForecastSection() {
  const handleTab = () => {
    // TODO(unconnected): Today / 3-Day / 7-Day Forecast have no prototype destination yet.
  };
  const handleReload = () => {
    // TODO(unconnected): refresh the forecast.
  };

  return (
    <section className="flex flex-col px-5 leading-[normal] pt-3 pb-2.5 text-forecast-ink">
      <div className="flex items-center justify-between">
        <div role="tablist" aria-label="Forecast range" className="flex items-end gap-5">
          {FORECAST_TABS.map((tab) => (
            <MobileUnderlineTab key={tab} label={tab} active={tab === 'Today'} tone="dark" onClick={handleTab} />
          ))}
        </div>
        <button
          type="button"
          onClick={handleReload}
          aria-label="Refresh forecast"
          className="flex size-7.5 cursor-pointer items-center justify-center rounded-full border border-forecast-ink/25"
        >
          <img src={reloadIcon} alt="" className="size-3.5" />
        </button>
      </div>

      <h2 className="mt-2 font-display text-mobile-condition">Watch today’s weather</h2>
      <p className="mt-0.75 text-mobile-note text-slate/90">
        Real-time conditions and short-term forecasts to help you plan the day and stay prepared.
      </p>

      <div className="mt-2.5 border-t border-forecast-ink/14 pt-2">
        <h3 className="font-display text-mobile-heading">The next 3 days</h3>
        <p className="mt-px text-mobile-note leading-[normal] text-slate/85">Tomorrow through Saturday · local time</p>
        <ul className="mt-0.5">
          {NEXT_THREE_DAYS.map((day) => (
            <MobileNextDayRow key={day.id} day={day} />
          ))}
        </ul>
      </div>

      <div className="mt-2.5 border-t border-forecast-ink/14 pt-2">
        <div className="flex items-end justify-between">
          <h3 className="font-display text-mobile-heading">7-Day Forecast</h3>
          <span className="text-mobile-eyebrow font-medium tracking-mobile-eyebrow text-slate/80">HIGH / LOW</span>
        </div>
        <ul className="mt-0.75">
          {SEVEN_DAY_FORECAST.map((day, index) => (
            <MobileSevenDayRow key={day.id} day={day} isToday={index === 0} />
          ))}
        </ul>
      </div>
    </section>
  );
}
