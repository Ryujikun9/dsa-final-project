import React from 'react';
import { CloudRain, Wind, CloudSun, Droplets } from 'lucide-react';
import type { WeatherReport } from '../../types/drrm';

interface WeatherCardProps {
  weather: WeatherReport | null;
  loading?: boolean;
  error?: string | null;
  borderless?: boolean;
  slotBadge?: string;
  className?: string;
}

function formatObservedTime(epoch: number, offsetSeconds: number): string {
  const localDate = new Date((epoch + offsetSeconds) * 1000);
  const date = localDate.toISOString().slice(0, 16).replace('T', ' ');
  const sign = offsetSeconds >= 0 ? '+' : '-';
  const absoluteOffset = Math.abs(offsetSeconds);
  const hours = String(Math.floor(absoluteOffset / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((absoluteOffset % 3600) / 60)).padStart(2, '0');
  return `${date} UTC${sign}${hours}:${minutes}`;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  weather,
  loading = false,
  error,
  borderless = false,
  slotBadge,
  className = '',
}) => {
  const [nowEpoch, setNowEpoch] = React.useState(0);
  React.useEffect(() => {
    const updateTime = () => setNowEpoch(Math.floor(Date.now() / 1000));
    updateTime();
    const timer = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const containerClass = borderless
    ? `text-slate-800 flex flex-col justify-between h-full ${className}`
    : `rounded-md border border-slate-200 bg-white p-4 shadow-xs text-slate-800 flex flex-col justify-between h-full ${className}`;
  const isStale = weather != null && (error != null || nowEpoch - weather.fetchedAtEpoch > 6 * 60 * 60);
  const status = weather ? (isStale ? 'STALE' : 'LIVE') : loading ? 'LOADING' : 'UNAVAILABLE';
  const statusClass = weather && !isStale
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : weather
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <CloudSun className="w-4 h-4 text-slate-600" />
          <h3 className="text-xs font-semibold text-slate-700">Localized weather</h3>
        </div>
        <div className="flex items-center gap-2">
          {slotBadge && (
            <span className="font-mono text-[10px] text-slate-400 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
              {slotBadge}
            </span>
          )}
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border ${statusClass}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${weather && !isStale ? 'bg-emerald-500' : weather ? 'bg-amber-500' : 'bg-slate-400'}`} />
            {status}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <div>
          <span className="text-2xl font-bold font-mono tracking-tight text-slate-900 tabular-nums">
            {weather ? `${Math.round(weather.current.temperatureC)}°C` : '—'}
          </span>
          <p className="text-xs text-slate-500 mt-0.5">
            {weather?.current.description ?? (loading ? 'Loading weather…' : 'Weather unavailable')}
          </p>
        </div>
        <div className="text-right space-y-1 text-xs">
          <div className="flex items-center justify-end gap-1.5 text-slate-600">
            <CloudRain className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono tabular-nums">{weather ? `${weather.current.rainfallMm} mm/h` : '—'}</span>
          </div>
          <div className="flex items-center justify-end gap-1.5 text-slate-600">
            <Wind className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono tabular-nums">{weather ? `${weather.current.windKph} km/h` : '—'}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-slate-600">
          <Droplets className="w-3.5 h-3.5 text-slate-400" />
          <span>Humidity <b className="font-mono">{weather ? `${weather.current.humidityPercent}%` : '—'}</b></span>
        </div>
        <div className="text-right text-slate-600">
          Peak 3-hour rain chance today <b className="font-mono">{weather ? `${weather.today.rainChancePercent}%` : '—'}</b>
        </div>
        <div className="col-span-2 text-slate-600">
          Today’s remaining forecast high / low <b className="font-mono">{weather ? `${Math.round(weather.today.highC)}° / ${Math.round(weather.today.lowC)}°C` : '—'}</b>
        </div>
      </div>

      <div className="mt-3.5 p-2.5 rounded-r-md border-l-2 border-sky-500 bg-sky-50/60 text-sky-950 text-xs">
        <p className="leading-relaxed">
          {error ?? (weather
            ? `OpenWeather forecast for ${weather.location}. This is not an official PAGASA warning.`
            : loading
              ? 'Connecting to the weather service.'
              : 'Could not load weather. Check that the backend is running.')}
        </p>
        {weather && (
          <p className="mt-1 text-[10px] text-sky-800">
            Current conditions: {formatObservedTime(weather.current.observedAtEpoch, weather.timezoneOffsetSeconds)}
            {' · '}Forecast fetched: {formatObservedTime(weather.fetchedAtEpoch, weather.timezoneOffsetSeconds)}
          </p>
        )}
      </div>
    </div>
  );
};

export default WeatherCard;
