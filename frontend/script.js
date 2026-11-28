(() => {
  // ---------- Sample data (swap for a real weather API later) ----------
  const BARANGAYS = ['Barangay 1', 'Barangay 2', 'Barangay 3', 'Barangay 4', 'Barangay 5']; // put your own barangays here
  const WEEK = [ // [highC, lowC, rain %, condition, icon]
    [29,25,90,'Heavy rain','rain'],[31,25,60,'Light rain','rain'],[31,25,40,'Cloudy','cloud'],
    [32,26,20,'Partly cloudy','partly'],[33,26,10,'Sunny','sun'],[32,27,15,'Partly cloudy','partly'],[30,25,55,'Light rain','rain']
  ];
  const NOW = { temp: 27, feels: 30, high: 29, low: 25 };
  const RANGE_MIN = 24, RANGE_MAX = 34; // scale for the week range bars

  // ---------- Icons ----------
  const rays = (cx, cy, r1, r2, n, col, w) => Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n, f = v => v.toFixed(2);
    return `<line x1="${f(cx + r1 * Math.cos(a))}" y1="${f(cy + r1 * Math.sin(a))}" x2="${f(cx + r2 * Math.cos(a))}" y2="${f(cy + r2 * Math.sin(a))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  }).join('');
  const svg = inner => `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const AMBER = '#F2C265', GRAY = '#E3E8EE', SKY = '#6FA3DB';
  const ICONS = {
    sun: svg(`<circle cx="12" cy="12" r="4.3" fill="${AMBER}"/>${rays(12,12,7,9.6,8,AMBER,1.7)}`),
    cloud: svg(`<path d="M6.5 19a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 17.6 9.6 4.7 4.7 0 0 1 17.5 19z" fill="${GRAY}"/>`),
    rain: svg(`<path d="M6.5 14.5a4 4 0 0 1-.3-7.98A5.4 5.4 0 0 1 16.6 6.2 4.2 4.2 0 0 1 17 14.5z" fill="#9FB4CB"/><path d="M8 17.5l-1.1 3M12.2 17.5l-1.1 3M16.4 17.5l-1.1 3" stroke="${SKY}" stroke-width="1.7" stroke-linecap="round"/>`),
    partly: svg(`<circle cx="8" cy="8" r="3.3" fill="${AMBER}"/>${rays(8,8,5.4,7.2,8,AMBER,1.4)}<path d="M9 21a3.6 3.6 0 0 1-.3-7.2A4.9 4.9 0 0 1 18 13a3.9 3.9 0 0 1 .2 8z" fill="${GRAY}"/>`)
  };
  const stroke = `stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"`;
  const UI = {
    pin: svg(`<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" ${stroke}/><circle cx="12" cy="10" r="2.3" ${stroke}/>`),
    chev: svg(`<path d="M6 9.5l6 6 6-6" ${stroke}/>`),
    reload: svg(`<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.5H15" ${stroke}/>`)
  };

  // ---------- State & helpers ----------
  const state = { unit: 'C', barangay: '' };
  const $ = id => document.getElementById(id);
  const temp = c => (state.unit === 'C' ? c : Math.round(c * 9 / 5 + 32)) + '°';
  const fmtTime = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const dayDate = i => { const d = new Date(); d.setDate(d.getDate() + i); return d; };

  // ---------- Render ----------
  function renderNow() {
    const now = new Date();
    $('dateLine').textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    $('temp').textContent = temp(NOW.temp);
    $('feels').textContent = temp(NOW.feels);
    $('hi').textContent = temp(NOW.high);
    $('lo').textContent = temp(NOW.low);
    $('asOf').textContent = fmtTime(now);
    $('condLabel').textContent = state.barangay ? `Current conditions · ${state.barangay}` : 'Current conditions';
  }

  function renderNext3() {
    const ol = $('days3'); ol.replaceChildren();
    WEEK.slice(1, 4).forEach(d => {
      const i = WEEK.indexOf(d), date = dayDate(i);
      const li = document.createElement('li');
      li.innerHTML = `<div class="day"><span class="t">${date.toLocaleDateString('en-US', { weekday: 'short' })}</span><span class="date-s">${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></div>
        <div class="mid">${ICONS[d[4]]}<div class="hl"><b>${temp(d[0])}</b><span>${temp(d[1])}</span></div></div>
        <div class="info"><span>${d[3]}</span><span class="rain">${d[2]}% rain</span></div>`;
      ol.appendChild(li);
    });
    $('next3Sub').textContent = `Tomorrow through ${dayDate(3).toLocaleDateString('en-US', { weekday: 'long' })} · local time`;
  }

  function renderWeek() {
    const rows = $('weekRows'); rows.replaceChildren();
    WEEK.forEach((d, i) => {
      const date = dayDate(i);
      const wd = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
      const md = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const left = (d[1] - RANGE_MIN) / (RANGE_MAX - RANGE_MIN) * 100, width = (d[0] - d[1]) / (RANGE_MAX - RANGE_MIN) * 100;
      const row = document.createElement('li'); row.className = 'row';
      row.innerHTML = `<div class="day${i === 0 ? ' today' : ''}">${wd}<span>${md}</span></div>${ICONS[d[4]]}<span class="c">${d[3]}</span><span class="r">${d[2]}%</span><span class="lo">${temp(d[1])}</span><div class="range" aria-hidden="true"><i style="left:${left}%;width:${width}%"></i></div><span class="hi">${temp(d[0])}</span>`;
      rows.appendChild(row);
    });
  }

  const renderAll = () => { renderNow(); renderNext3(); renderWeek(); };

  // ---------- Interactions ----------
  document.querySelectorAll('.units button').forEach(btn => btn.addEventListener('click', () => {
    state.unit = btn.dataset.unit;
    document.querySelectorAll('.units button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    renderAll();
  }));

  const sel = $('barangay');
  sel.innerHTML = `<option value="">Select barangay</option>` + BARANGAYS.map(b => `<option>${b}</option>`).join('');
  sel.addEventListener('change', () => { state.barangay = sel.value; renderNow(); $('status').textContent = sel.value ? `Showing weather for ${sel.value}` : ''; });

  const reload = $('reload');
  reload.addEventListener('click', () => {
    reload.classList.remove('spin'); void reload.offsetWidth; reload.classList.add('spin');
    renderAll(); $('status').textContent = `Forecast updated at ${fmtTime(new Date())}`;
  });

  const tabs = [...document.querySelectorAll('.tabs a')];
  tabs.forEach(a => a.addEventListener('click', () => tabs.forEach(t => { const on = t === a; t.classList.toggle('active', on); on ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'); })));

  // ---------- Boot ----------
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = ICONS[el.dataset.icon]);
  document.querySelectorAll('[data-ui]').forEach(el => el.innerHTML = UI[el.dataset.ui]);
  renderAll();
})();
