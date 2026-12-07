/* OpenWeather-backed weather report. Requests go through the Spring backend. */
(() => {
  const root = document.getElementById('weather-report');
  if (!root) return;
  const $ = key => root.querySelector(`[data-wx="${key}"]`);

  const rays = (cx, cy, r1, r2, count, color, width) => Array.from({ length: count }, (_, i) => {
    const angle = i * 2 * Math.PI / count;
    return `<line x1="${(cx + r1 * Math.cos(angle)).toFixed(2)}" y1="${(cy + r1 * Math.sin(angle)).toFixed(2)}" x2="${(cx + r2 * Math.cos(angle)).toFixed(2)}" y2="${(cy + r2 * Math.sin(angle)).toFixed(2)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  }).join('');
  const svg = inner => `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const makeIcons = palette => ({
    sun: svg(`<circle cx="12" cy="12" r="4.3" fill="${palette.sun}"/>${rays(12, 12, 7, 9.6, 8, palette.sun, 1.7)}`),
    cloud: svg(`<path d="M6.5 19a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 17.6 9.6 4.7 4.7 0 0 1 17.5 19z" fill="${palette.cloud}"/>`),
    rain: svg(`<path d="M6.5 14.5a4 4 0 0 1-.3-7.98A5.4 5.4 0 0 1 16.6 6.2 4.2 4.2 0 0 1 17 14.5z" fill="${palette.rainCloud}"/><path d="M8 17.5l-1.1 3M12.2 17.5l-1.1 3M16.4 17.5l-1.1 3" stroke="${palette.drop}" stroke-width="1.7" stroke-linecap="round"/>`),
    partly: svg(`<circle cx="8" cy="8" r="3.3" fill="${palette.sun}"/>${rays(8, 8, 5.4, 7.2, 8, palette.sun, 1.4)}<path d="M9 21a3.6 3.6 0 0 1-.3-7.2A4.9 4.9 0 0 1 18 13a3.9 3.9 0 0 1 .2 8z" fill="${palette.cloud}"/>`),
  });
  const icons = {
    dark: makeIcons({ sun: '#F2C265', cloud: '#E3E8EE', rainCloud: '#9FB4CB', drop: '#6FA3DB' }),
    light: makeIcons({ sun: '#F2B544', cloud: '#BCC9D9', rainCloud: '#8EA3BD', drop: '#3B7DD8' }),
  };
  const stroke = 'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const ui = {
    reload: svg(`<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.5H15" ${stroke}/>`),
  };

  const makeFallbackForecast = () => {
    const descriptions = ['Partly cloudy', 'Light rain', 'Cloudy', 'Partly cloudy', 'Sunny'];
    const weatherIds = [802, 500, 803, 802, 800];
    const now = Math.floor(Date.now() / 1000);
    return descriptions.map((description, index) => ({
      dateEpoch: now + index * 86400,
      highC: [29, 31, 31, 32, 33][index],
      lowC: [25, 25, 25, 26, 26][index],
      rainChancePercent: [20, 60, 40, 20, 10][index],
      uvIndex: null,
      description,
      weatherId: weatherIds[index],
    }));
  };
  const fallbackForecast = makeFallbackForecast();
  const data = {
    location: 'Legazpi',
    timezoneOffsetSeconds: 28800,
    current: {
      observedAtEpoch: Math.floor(Date.now() / 1000),
      temperatureC: 27,
      feelsLikeC: 30,
      windKph: 12,
      humidityPercent: 78,
      rainfallMm: 0,
      description: 'Partly cloudy',
      weatherId: 802,
    },
    today: fallbackForecast[0],
    forecast: fallbackForecast,
  };
  const UV_CACHE_KEY = 'drrm-weather-uv-v1';
  const UV_CACHE_MAX_AGE = 24 * 60 * 60 * 1000;
  const UV_REFRESH_INTERVAL = 3 * 60 * 60 * 1000;
  const state = { unit: 'C', live: false, loading: false, selectedDayEpoch: null, uvByDate: {}, uvFetchedAt: 0 };
  let weatherPollTimer;
  let uvPollTimer;

  const iconName = id => {
    const group = Math.floor(Number(id) / 100);
    if (group >= 2 && group <= 6) return 'rain';
    if (group === 7 || group >= 9) return 'cloud';
    if (Number(id) === 800) return 'sun';
    if (Number(id) <= 802) return 'partly';
    return 'cloud';
  };
  const temperature = c => `${state.unit === 'C' ? Math.round(c) : Math.round(c * 9 / 5 + 32)}°`;
  const localDate = epoch => new Date((epoch + data.timezoneOffsetSeconds) * 1000);
  const localDateKey = epoch => {
    const date = localDate(epoch);
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
  };
  const dateText = (epoch, options) => localDate(epoch).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
  const timeText = epoch => localDate(epoch).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
  const capitalize = text => String(text || 'Weather unavailable').replace(/\b\w/g, char => char.toUpperCase());
  const safeText = text => String(text ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const weatherIcon = (id, theme = 'light') => icons[theme][iconName(id)];

  function readUvCache() {
    try {
      const cached = JSON.parse(window.localStorage.getItem(UV_CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.fetchedAt < UV_CACHE_MAX_AGE && cached.daily && typeof cached.daily === 'object') {
        state.uvFetchedAt = cached.fetchedAt;
        state.uvByDate = cached.daily;
      }
    } catch (error) {
      console.warn('Could not read cached UV forecast.', error);
    }
  }

  function applyUvCache() {
    const apply = day => {
      const value = state.uvByDate[localDateKey(day.dateEpoch)];
      if (Number.isFinite(value)) day.uvIndex = value;
    };
    data.forecast?.forEach(apply);
    if (data.today) apply(data.today);
  }

  async function loadUvForecast() {
    const needsCoverage = data.forecast?.some(day => !Number.isFinite(state.uvByDate[localDateKey(day.dateEpoch)]));
    if (state.uvFetchedAt && Date.now() - state.uvFetchedAt < UV_REFRESH_INTERVAL && !needsCoverage) {
      applyUvCache();
      renderNow();
      return;
    }

    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: '13.1391',
      longitude: '123.7438',
      daily: 'uv_index_max',
      timezone: 'Asia/Manila',
      forecast_days: '5',
    });

    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) throw new Error(`UV service returned ${response.status}`);
      const result = await response.json();
      const dates = result.daily?.time;
      const values = result.daily?.uv_index_max;
      if (!Array.isArray(dates) || !Array.isArray(values)) throw new Error('UV service returned an incomplete forecast.');

      const daily = {};
      dates.forEach((date, index) => {
        const rawValue = values[index];
        const value = Number(rawValue);
        if (rawValue !== null && rawValue !== undefined && Number.isFinite(value)) daily[date] = value;
      });
      if (Object.keys(daily).length === 0) throw new Error('UV service returned no daily values.');

      state.uvByDate = daily;
      state.uvFetchedAt = Date.now();
      try {
        window.localStorage.setItem(UV_CACHE_KEY, JSON.stringify({ fetchedAt: state.uvFetchedAt, daily }));
      } catch (error) {
        console.warn('Could not cache UV forecast.', error);
      }
    } catch (error) {
      console.warn('UV forecast refresh failed; keeping the last cached values.', error);
    }

    applyUvCache();
    renderNow();
  }

  function scheduleUvRefresh() {
    window.clearTimeout(uvPollTimer);
    uvPollTimer = window.setTimeout(async () => {
      await loadUvForecast();
      scheduleUvRefresh();
    }, UV_REFRESH_INTERVAL);
  }

  function renderNow() {
    const current = data.current;
    $('date').textContent = dateText(current.observedAtEpoch, { weekday: 'long', month: 'long', day: 'numeric' });
    $('temp').textContent = temperature(current.temperatureC);
    $('feels').textContent = temperature(current.feelsLikeC);
    $('hi').textContent = temperature(data.today.highC);
    $('lo').textContent = temperature(data.today.lowC);
    $('condition').textContent = capitalize(current.description);
    $('wind').textContent = state.unit === 'C' ? Math.round(current.windKph) : Math.round(current.windKph * 0.621371);
    $('windUnit').textContent = state.unit === 'C' ? 'km/h' : 'mph';
    $('humidity').textContent = current.humidityPercent;
    $('rainChance').textContent = data.today.rainChancePercent;
    $('uv').textContent = data.today.uvIndex == null
      ? '—'
      : Number(data.today.uvIndex).toFixed(1).replace(/\.0$/, '');
    $('uvLabel').textContent = data.today.uvIndex == null ? 'unavailable' : 'daily max';
    $('fetchedAt').textContent = timeText(data.fetchedAtEpoch || current.observedAtEpoch);
    $('note').textContent = state.live
      ? 'Live OpenWeather data · refreshed by the backend.'
      : 'Sample values only — waiting for a live OpenWeather report.';
    root.querySelector('[data-wx-icon]').innerHTML = weatherIcon(current.weatherId, 'dark');
  }

  function renderNext3() {
    const list = $('days3');
    list.replaceChildren();
    data.forecast.slice(1, 4).forEach(day => {
      const li = document.createElement('li');
      li.dataset.wxDaySelect = String(day.dateEpoch);
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.innerHTML = `<div class="wx-day"><b>${safeText(dateText(day.dateEpoch, { weekday: 'short' }))}</b><span>${safeText(dateText(day.dateEpoch, { month: 'short', day: 'numeric' }))}</span></div>
        <div class="wx-mid">${weatherIcon(day.weatherId)}<div class="wx-hl"><b>${temperature(day.highC)}</b><span>${temperature(day.lowC)}</span></div></div>
        <div class="wx-info"><span>${safeText(capitalize(day.description))}</span><em>${day.rainChancePercent}% peak 3h</em></div>`;
      list.appendChild(li);
    });
    const thirdDay = data.forecast[3];
    if (thirdDay) $('next3Sub').textContent = `Tomorrow through ${dateText(thirdDay.dateEpoch, { weekday: 'long' })} · local time`;
  }

  function renderWeek() {
    const list = $('week');
    list.replaceChildren();
    const days = data.forecast.slice(0, 5);
    const min = Math.min(...days.map(day => day.lowC));
    const max = Math.max(...days.map(day => day.highC));
    const range = Math.max(1, max - min);
    days.forEach((day, index) => {
      const dayName = index === 0 ? 'Today' : dateText(day.dateEpoch, { weekday: 'short' });
      const monthDay = dateText(day.dateEpoch, { month: 'short', day: 'numeric' });
      const left = ((day.lowC - min) / range) * 100;
      const width = ((day.highC - day.lowC) / range) * 100;
      const li = document.createElement('li');
      li.innerHTML = `<div class="d${index === 0 ? ' today' : ''}">${safeText(dayName)}<span>${safeText(monthDay)}</span></div>${weatherIcon(day.weatherId)}<span class="c">${safeText(capitalize(day.description))}</span><span class="r">${day.rainChancePercent}%</span><span class="lo">${temperature(day.lowC)}</span><div class="wx-range" aria-hidden="true"><i style="left:${left}%;width:${width}%"></i></div><span class="hi">${temperature(day.highC)}</span>`;
      list.appendChild(li);
    });
  }
  function syncSelectedDay() {
    const cards = [...root.querySelectorAll('[data-wx-day-select]')];
    if (!cards.some(card => Number(card.dataset.wxDaySelect) === state.selectedDayEpoch)) {
      state.selectedDayEpoch = Number(cards[0]?.dataset.wxDaySelect) || null;
    }
    cards.forEach(card => {
      const selected = Number(card.dataset.wxDaySelect) === state.selectedDayEpoch;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', String(selected));
      card.setAttribute('aria-label', `Focus ${card.querySelector('.wx-day b')?.textContent ?? 'day'} forecast`);
    });
  }

  function selectForecastDay(dateEpoch) {
    state.selectedDayEpoch = Number(dateEpoch);
    syncSelectedDay();
  }

  const renderAll = () => { renderNow(); renderNext3(); renderWeek(); syncSelectedDay(); };

  function scheduleNextWeatherPoll() {
    window.clearTimeout(weatherPollTimer);
    const delay = state.live ? 5 * 60 * 1000 : 15 * 1000;
    weatherPollTimer = window.setTimeout(() => loadWeather(false), delay);
  }

  const sections = [...root.querySelectorAll('[data-wx-section]')];
  const tabs = [...root.querySelectorAll('[data-wx-tab]')];
  const days3List = $('days3');
  days3List.addEventListener('click', event => {
    const card = event.target.closest('[data-wx-day-select]');
    if (card) selectForecastDay(card.dataset.wxDaySelect);
  });
  days3List.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('[data-wx-day-select]');
    if (!card) return;
    event.preventDefault();
    card.click();
  });
  function setActive(name) {
    sections.forEach(section => section.classList.toggle('wx-active', section.dataset.wxSection === name));
    tabs.forEach(tab => {
      const active = tab.dataset.wxTab === name;
      tab.classList.toggle('active', active);
      if (active) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    setActive(tab.dataset.wxTab);
    root.querySelector(`[data-wx-section="${tab.dataset.wxTab}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }));
  root.addEventListener('click', event => {
    if (!event.target.closest('a, button')) sections.forEach(section => section.classList.remove('wx-active'));
  });

  root.querySelectorAll('[data-wx-unit]').forEach(button => button.addEventListener('click', () => {
    state.unit = button.dataset.wxUnit;
    root.querySelectorAll('[data-wx-unit]').forEach(unitButton => unitButton.setAttribute('aria-pressed', String(unitButton === button)));
    renderAll();
  }));

  async function loadWeather(announce = true, forceRefresh = false) {
    if (state.loading) return;
    state.loading = true;
    const reload = $('reload');
    reload.classList.add('spin');
    reload.disabled = true;
    reload.setAttribute('aria-busy', 'true');
    if (announce) {
      $('status').textContent = forceRefresh
        ? 'Requesting a fresh report from OpenWeather.'
        : 'Loading the latest weather report.';
      if (forceRefresh) $('forecastNotice').textContent = 'Fetching fresh conditions and forecast from OpenWeather…';
    }

    try {
      const response = await fetch(forceRefresh ? '/api/weather/refresh-now' : '/api/weather', {
        method: forceRefresh ? 'POST' : 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!response.ok) {
        const details = await response.json().catch(() => ({}));
        const retrySeconds = Number(details.retryAfterSeconds);
        const message = response.status === 429 && Number.isFinite(retrySeconds) && retrySeconds > 0
          ? `Please wait ${Math.ceil(retrySeconds / 60)} minute${Math.ceil(retrySeconds / 60) === 1 ? '' : 's'} before refreshing again.`
          : (details.message || `Weather service returned ${response.status}.`);
        throw new Error(message);
      }
      const latest = await response.json();
      if (!latest.current || !latest.today || !Array.isArray(latest.forecast) || latest.forecast.length < 5) {
        throw new Error('Weather service returned an incomplete forecast.');
      }
      Object.assign(data, latest);
      applyUvCache();
      state.live = true;
      renderAll();
      $('forecastNotice').textContent = 'Live OpenWeather report. Today’s condition reflects current observations; later daily conditions summarize the most common forecast period. Rain chance is the peak 3-hour probability, not an all-day chance.';
      $('status').textContent = forceRefresh
        ? `Fresh OpenWeather report fetched at ${timeText(data.fetchedAtEpoch)}.`
        : `Forecast fetched at ${timeText(data.fetchedAtEpoch)}.`;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The weather refresh failed.';
      $('note').textContent = state.live
        ? 'Could not refresh live weather; keeping the last successful forecast.'
        : 'Sample values only — live weather is unavailable. Check the backend connection and OpenWeather API key.';
      $('forecastNotice').textContent = state.live
        ? `${message} Showing the last successful report.`
        : `${message} No live OpenWeather report is available yet.`;
      $('status').textContent = announce ? message : '';
      console.warn('Weather report refresh failed.', error);
    } finally {
      state.loading = false;
      reload.disabled = false;
      reload.classList.remove('spin');
      reload.removeAttribute('aria-busy');
      scheduleNextWeatherPoll();
    }
  }

  root.querySelectorAll('[data-wx-icon]').forEach(element => {
    element.innerHTML = weatherIcon(data.current.weatherId, element.dataset.wxTheme || 'light');
  });
  root.querySelectorAll('[data-wx-ui]').forEach(element => { element.innerHTML = ui[element.dataset.wxUi]; });
  $('reload').addEventListener('click', () => loadWeather(true, true));
  root.querySelectorAll('[data-wx-exit]').forEach(button => button.addEventListener('click', () => {
    root.dispatchEvent(new CustomEvent('weather-exit', { bubbles: true }));
  }));

  renderAll();
  readUvCache();
  applyUvCache();
  loadWeather(false);
  loadUvForecast();
  scheduleUvRefresh();
})();
