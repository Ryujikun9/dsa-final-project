/* ==========================================================================
   Weather Report (static card)
   - Shows the report as-is; your backend / dashboard decides when to show it.
   - Pressing "Exit" fires a  "weather-exit"  event on the card so your code can hide it:
       document.getElementById('weather-report').addEventListener('weather-exit', () => { ... });
   ========================================================================== */
(() => {
  const root = document.getElementById('weather-report');
  if (!root) return;
  const $ = k => root.querySelector(`[data-wx="${k}"]`);

  // ---------- Sample data (replace with a real weather source later) ----------
  const WEEK = [ // [highC, lowC, rain %, condition, icon]
    [29,25,90,'Heavy rain','rain'],[31,25,60,'Light rain','rain'],[31,25,40,'Cloudy','cloud'],
    [32,26,20,'Partly cloudy','partly'],[33,26,10,'Sunny','sun'],[32,27,15,'Partly cloudy','partly'],[30,25,55,'Light rain','rain']
  ];
  const NOW = { temp: 27, feels: 30, high: 29, low: 25 };
  const RANGE_MIN = 24, RANGE_MAX = 34; // scale used by the 7-day range bars

  // ---------- Icons (one set for the dark photo panel, one for the light panel) ----------
  const rays = (cx, cy, r1, r2, n, col, w) => Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n, f = v => v.toFixed(2);
    return `<line x1="${f(cx + r1 * Math.cos(a))}" y1="${f(cy + r1 * Math.sin(a))}" x2="${f(cx + r2 * Math.cos(a))}" y2="${f(cy + r2 * Math.sin(a))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  }).join('');
  const svg = inner => `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const makeIcons = p => ({
    sun: svg(`<circle cx="12" cy="12" r="4.3" fill="${p.sun}"/>${rays(12,12,7,9.6,8,p.sun,1.7)}`),
    cloud: svg(`<path d="M6.5 19a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 17.6 9.6 4.7 4.7 0 0 1 17.5 19z" fill="${p.cloud}"/>`),
    rain: svg(`<path d="M6.5 14.5a4 4 0 0 1-.3-7.98A5.4 5.4 0 0 1 16.6 6.2 4.2 4.2 0 0 1 17 14.5z" fill="${p.rainCloud}"/><path d="M8 17.5l-1.1 3M12.2 17.5l-1.1 3M16.4 17.5l-1.1 3" stroke="${p.drop}" stroke-width="1.7" stroke-linecap="round"/>`),
    partly: svg(`<circle cx="8" cy="8" r="3.3" fill="${p.sun}"/>${rays(8,8,5.4,7.2,8,p.sun,1.4)}<path d="M9 21a3.6 3.6 0 0 1-.3-7.2A4.9 4.9 0 0 1 18 13a3.9 3.9 0 0 1 .2 8z" fill="${p.cloud}"/>`)
  });
  const ICONS = {
    dark:  makeIcons({ sun: '#F2C265', cloud: '#E3E8EE', rainCloud: '#9FB4CB', drop: '#6FA3DB' }),
    light: makeIcons({ sun: '#F2B544', cloud: '#BCC9D9', rainCloud: '#8EA3BD', drop: '#3B7DD8' })
  };
  const st = `stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"`;
  const UI = {
    pin: svg(`<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" ${st}/><circle cx="12" cy="10" r="2.3" ${st}/>`),
    chev: svg(`<path d="M6 9.5l6 6 6-6" ${st}/>`),
    reload: svg(`<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.5H15" ${st}/>`)
  };

  // ---------- State & helpers ----------
  const state = { unit: 'C' };
  const temp = c => (state.unit === 'C' ? c : Math.round(c * 9 / 5 + 32)) + '°';
  const fmtTime = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const dayDate = i => { const d = new Date(); d.setDate(d.getDate() + i); return d; };

  // ---------- Render ----------
  function renderNow() {
    const now = new Date();
    $('date').textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    $('temp').textContent = temp(NOW.temp);
    $('feels').textContent = temp(NOW.feels);
    $('hi').textContent = temp(NOW.high);
    $('lo').textContent = temp(NOW.low);
    $('asOf').textContent = fmtTime(now);
  }
  function renderNext3() {
    const ol = $('days3'); ol.replaceChildren();
    for (let i = 1; i <= 3; i++) {
      const d = WEEK[i], date = dayDate(i), li = document.createElement('li');
      li.innerHTML = `<div class="wx-day"><b>${date.toLocaleDateString('en-US', { weekday: 'short' })}</b><span>${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></div>
        <div class="wx-mid">${ICONS.light[d[4]]}<div class="wx-hl"><b>${temp(d[0])}</b><span>${temp(d[1])}</span></div></div>
        <div class="wx-info"><span>${d[3]}</span><em>${d[2]}% rain</em></div>`;
      ol.appendChild(li);
    }
    $('next3Sub').textContent = `Tomorrow through ${dayDate(3).toLocaleDateString('en-US', { weekday: 'long' })} · local time`;
  }
  function renderWeek() {
    const ol = $('week'); ol.replaceChildren();
    WEEK.forEach((d, i) => {
      const date = dayDate(i);
      const wd = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
      const md = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const left = (d[1] - RANGE_MIN) / (RANGE_MAX - RANGE_MIN) * 100, width = (d[0] - d[1]) / (RANGE_MAX - RANGE_MIN) * 100;
      const li = document.createElement('li');
      li.innerHTML = `<div class="d${i === 0 ? ' today' : ''}">${wd}<span>${md}</span></div>${ICONS.light[d[4]]}<span class="c">${d[3]}</span><span class="r">${d[2]}%</span><span class="lo">${temp(d[1])}</span><div class="wx-range" aria-hidden="true"><i style="left:${left}%;width:${width}%"></i></div><span class="hi">${temp(d[0])}</span>`;
      ol.appendChild(li);
    });
  }
  const renderAll = () => { renderNow(); renderNext3(); renderWeek(); };

  // ---------- Section highlight (tabs) ----------
  const sections = [...root.querySelectorAll('[data-wx-section]')];
  const tabs = [...root.querySelectorAll('[data-wx-tab]')];
  function setActive(name) {
    sections.forEach(s => s.classList.toggle('wx-active', s.dataset.wxSection === name));
    tabs.forEach(t => { const on = t.dataset.wxTab === name; t.classList.toggle('active', on); on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
  }
  tabs.forEach(t => t.addEventListener('click', () => {
    setActive(t.dataset.wxTab);
    root.querySelector(`[data-wx-section="${t.dataset.wxTab}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }));
  // clicking a blank space clears the highlight (buttons and links are ignored)
  root.addEventListener('click', e => {
    if (!e.target.closest('a, button')) sections.forEach(s => s.classList.remove('wx-active'));
  });

  // ---------- Controls ----------
  root.querySelectorAll('[data-wx-unit]').forEach(b => b.addEventListener('click', () => {
    state.unit = b.dataset.wxUnit;
    root.querySelectorAll('[data-wx-unit]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderAll();
  }));
  const reload = $('reload');
  reload.addEventListener('click', () => {
    reload.classList.remove('spin'); void reload.offsetWidth; reload.classList.add('spin');
    renderAll(); $('status').textContent = `Forecast updated at ${fmtTime(new Date())}`;
  });

  // ---------- Exit button: tell the page it was pressed ----------
  root.querySelectorAll('[data-wx-exit]').forEach(b => b.addEventListener('click', () => root.dispatchEvent(new CustomEvent('weather-exit', { bubbles: true }))));

  // ---------- Boot ----------
  root.querySelectorAll('[data-wx-icon]').forEach(el => el.innerHTML = ICONS[el.dataset.wxTheme === 'dark' ? 'dark' : 'light'][el.dataset.wxIcon]);
  root.querySelectorAll('[data-wx-ui]').forEach(el => el.innerHTML = UI[el.dataset.wxUi]);
  renderAll();
})();
