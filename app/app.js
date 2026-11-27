// Indonesia in Numbers — app logic (ES module, no dependencies).
//
// What it does:
//   * hash routing between the five views (#/overview, #/people, ...)
//   * renders stat tiles from data.js
//   * draws every chart by hand on <canvas> (line, bar, horizontal bar, donut)
//   * the Provinces view: live search, clickable column sorting, and a
//     province selector that fills in a detail card
//   * chart toggles (line/bars, GDP total/per-capita) that re-draw on demand
//
// No network requests anywhere; all data is imported from ./data.js.

import {
  HEADLINE, POPULATION_SERIES, GDP_SERIES, GDP_PER_CAPITA_SERIES,
  INFLATION_SERIES, UNEMPLOYMENT_SERIES, AGE_STRUCTURE, RELIGION,
  SECTORS, TOP_EXPORTS, ISLAND_GROUPS, PROVINCES,
} from './data.js';

// ---------------------------------------------------------------------------
// tiny helpers
// ---------------------------------------------------------------------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmt = (n, decimals = 1) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
const fmtInt = (n) => n.toLocaleString('en-US');
const RED = '#b91c1c';
const RED_DARK = '#7f1d1d';
const SLATE = '#475569';
const GRID = '#e2e8f0';
const PALETTE = ['#b91c1c', '#0f766e', '#b45309', '#334155', '#7c3aed', '#64748b'];

function tile(numHtml, label, sub) {
  return `<div class="tile"><div class="num">${numHtml}</div><div class="lbl">${label}</div><div class="sub">${sub}</div></div>`;
}

// ---------------------------------------------------------------------------
// routing — five views, one page
// ---------------------------------------------------------------------------
const VIEWS = ['overview', 'people', 'economy', 'provinces', 'geography'];

function currentView() {
  const hash = location.hash.replace(/^#\/?/, '');
  return VIEWS.includes(hash) ? hash : 'overview';
}

function showView(name) {
  for (const v of VIEWS) {
    const section = $(`#view-${v}`);
    if (section) section.hidden = v !== name;
  }
  // keep both navs in sync
  $$('[data-view]').forEach((a) => {
    if (a.getAttribute('data-view') === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  // charts only draw at their true size once visible — draw on demand
  drawViewCharts(name);
  document.title = `Indonesia in Numbers — ${name[0].toUpperCase() + name.slice(1)}`;
}

window.addEventListener('hashchange', () => showView(currentView()));

// ---------------------------------------------------------------------------
// canvas chart helpers (all hand-drawn, no libraries)
// ---------------------------------------------------------------------------
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  return { ctx, w, h };
}

function axes(ctx, x0, y0, x1, y1, yTicks, yLabel) {
  ctx.strokeStyle = GRID;
  ctx.fillStyle = SLATE;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const t of yTicks) {
    const y = y0 - (t.value / yTicks[yTicks.length - 1].value) * (y0 - y1);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.fillText(t.label, x0 - 8, y);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = SLATE;
  ctx.fillText(yLabel, x0, y1 - 14);
}

function lineOrBarChart(canvas, series, { type = 'line', color = RED, yFormat = (v) => String(v), yMax = null, yLabel = '' } = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 56, padR = 16, padT = 26, padB = 30;
  const x0 = padL, x1 = w - padR, y0 = h - padB, y1 = padT;
  const max = yMax ?? Math.max(...series.map(([, v]) => v)) * 1.1;
  const min = 0;
  const n = series.length;
  const xAt = (i) => x0 + (i / (n - 1)) * (x1 - x0);
  const yAt = (v) => y0 - ((v - min) / (max - min)) * (y0 - y1);

  // y gridlines: 4 steps
  const ticks = [0, 1, 2, 3, 4].map((i) => ({ value: (max / 4) * i, label: yFormat((max / 4) * i) }));
  axes(ctx, x0, y0, x1, y1, ticks, yLabel);

  // x labels (every other year, or every label when few)
  ctx.fillStyle = SLATE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const step = n > 8 ? 2 : 1;
  series.forEach(([year], i) => {
    if (i % step === 0 || i === n - 1) ctx.fillText(String(year), xAt(i), y0 + 8);
  });

  if (type === 'bar') {
    const bw = Math.min(34, ((x1 - x0) / n) * 0.6);
    series.forEach(([, v], i) => {
      ctx.fillStyle = color;
      const bx = xAt(i) - bw / 2;
      ctx.fillRect(bx, yAt(v), bw, y0 - yAt(v));
    });
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    series.forEach(([, v], i) => (i === 0 ? ctx.moveTo(xAt(i), yAt(v)) : ctx.lineTo(xAt(i), yAt(v))));
    ctx.stroke();
    // dots + end value label
    ctx.fillStyle = color;
    series.forEach(([, v], i) => {
      ctx.beginPath(); ctx.arc(xAt(i), yAt(v), 3.5, 0, Math.PI * 2); ctx.fill();
    });
    const last = series[n - 1];
    ctx.font = 'bold 13px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(yFormat(last[1]), Math.min(xAt(n - 1) - 34, x1 - 44), yAt(last[1]) - 8);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  }
}

function horizontalBars(canvas, rows, { valueFormat = (v) => fmt(v) } = {}) {
  // rows: [{label, value}] already sorted desc
  const { ctx, w, h } = setupCanvas(canvas);
  const rowH = (h - 20) / rows.length;
  const labelW = 150;
  const max = Math.max(...rows.map((r) => r.value));
  rows.forEach((r, i) => {
    const y = 10 + i * rowH;
    const barY = y + 8;
    const barH = Math.max(14, rowH - 18);
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.label, labelW - 10, barY + barH / 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(labelW, barY, w - labelW - 70, barH);
    ctx.fillStyle = i === 0 ? RED_DARK : RED;
    ctx.fillRect(labelW, barY, ((w - labelW - 70) * r.value) / max, barH);
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(valueFormat(r.value), w - 64, barY + barH / 2);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  });
}

function donut(canvas, parts, { centerLabel = '' } = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 18, inner = r * 0.58;
  const total = parts.reduce((s, p) => s + p.pct, 0);
  let start = -Math.PI / 2;
  parts.forEach((p, i) => {
    const sweep = (p.pct / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.fill();
    // label outside the slice when it is big enough
    if (p.pct >= 4) {
      const mid = start + sweep / 2;
      const lx = cx + Math.cos(mid) * (r + 0);
      const ly = cy + Math.sin(mid) * (r + 0);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px -apple-system, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${fmt(p.pct, p.pct % 1 ? 1 : 0)}%`, lx * 0 + cx + Math.cos(mid) * (r * 0.72), cy + Math.sin(mid) * (r * 0.72));
    }
    start += sweep;
  });
  // hole + centre label
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  if (centerLabel) {
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 15px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(centerLabel, cx, cy);
  }
}

// ---------------------------------------------------------------------------
// stat tiles
// ---------------------------------------------------------------------------
function renderTiles() {
  $('#overview-tiles').innerHTML = [
    tile(`${fmt(HEADLINE.populationMillions)}<small>M</small>`, 'Population', '2025 · BPS'),
    tile(`$${fmt(HEADLINE.gdpTrillionUsd, 2)}<small>T</small>`, 'GDP', '2024, nominal'),
    tile(`${fmt(HEADLINE.gdpGrowthPct)}<small>%</small>`, 'GDP growth', '2024, year on year'),
    tile(`${fmt(HEADLINE.inflationPct)}<small>%</small>`, 'Inflation', '2025'),
    tile(`${fmt(HEADLINE.lifeExpectancy)} <small>yrs</small>`, 'Life expectancy', 'BPS 2024'),
    tile(`${fmtInt(HEADLINE.landAreaKm2)} <small>km²</small>`, 'Land area', '17,508 islands'),
  ].join('');

  $('#people-tiles').innerHTML = [
    tile(`${fmt(HEADLINE.populationMillions)}<small>M</small>`, 'Population', 'Growth 0.8%/yr'),
    tile(`${fmt(HEADLINE.medianAge)}`, 'Median age', 'Years, 2024'),
    tile(`${fmt(HEADLINE.urbanSharePct)}<small>%</small>`, 'Urban', 'Share of population'),
    tile(`${fmt(HEADLINE.lifeExpectancy)} <small>yrs</small>`, 'Life expectancy', 'BPS 2024'),
    tile(`${fmt(HEADLINE.literacyPct)}<small>%</small>`, 'Literacy', 'Ages 15+, 2024'),
    tile(`${fmt(HEADLINE.meanSchoolingYears)} <small>yrs</small>`, 'Mean schooling', 'BPS 2024'),
  ].join('');

  $('#economy-tiles').innerHTML = [
    tile(`$${fmt(HEADLINE.gdpTrillionUsd, 2)}<small>T</small>`, 'GDP', '2024, nominal'),
    tile(`$${fmtInt(HEADLINE.gdpPerCapitaUsd)}`, 'GDP per capita', '2024'),
    tile(`${fmt(HEADLINE.gdpGrowthPct)}<small>%</small>`, 'GDP growth', '2024'),
    tile(`${fmt(HEADLINE.unemploymentPct)}<small>%</small>`, 'Unemployment', '2024'),
    tile(`${fmt(HEADLINE.povertyPct)}<small>%</small>`, 'Poverty rate', 'BPS 2024'),
    tile(`${fmt(HEADLINE.gini, 3)}`, 'Gini ratio', 'Income inequality, 2024'),
  ].join('');

  $('#geo-tiles').innerHTML = [
    tile(`${fmtInt(HEADLINE.landAreaKm2)} <small>km²</small>`, 'Land area', 'World’s 14th largest'),
    tile(`${fmtInt(HEADLINE.islands)}`, 'Islands', 'Largest archipelago'),
    tile(`${fmtInt(HEADLINE.coastlineKm)} <small>km</small>`, 'Coastline', '2nd longest in the world'),
    tile(`${fmtInt(HEADLINE.highestPointM)} <small>m</small>`, 'Highest point', 'Puncak Jaya, Papua'),
    tile(`${HEADLINE.timeZones}`, 'Time zones', 'WIB · WITA · WIT'),
    tile(`27<small>°C</small>`, 'Average temperature', 'Tropical, year-round'),
  ].join('');
}

// ---------------------------------------------------------------------------
// bar lists (island groups, top exports)
// ---------------------------------------------------------------------------
function renderBarList(el, rows, maxLabel) {
  const max = Math.max(...rows.map((r) => r.value));
  el.innerHTML = rows.map((r) => `
    <div class="bar-row">
      <span>${r.label}</span>
      <span class="bar-track"><span class="bar-fill" style="display:block;width:${((r.value / max) * 100).toFixed(1)}%"></span></span>
      <span class="val">${r.display}</span>
    </div>`).join('');
}

// ---------------------------------------------------------------------------
// per-view charts (drawn when the view becomes visible)
// ---------------------------------------------------------------------------
const drawn = new Set();
let popType = 'line';
let gdpType = 'line';
let gdpMeasure = 'total';

function drawViewCharts(view) {
  if (view === 'overview' && !drawn.has('pop')) {
    lineOrBarChart($('#chart-pop'), POPULATION_SERIES, {
      type: popType, yFormat: (v) => `${Math.round(v)}M`, yLabel: 'millions',
    });
    drawn.add('pop');
  }
  if (view === 'people' && !drawn.has('people')) {
    lineOrBarChart($('#chart-age'), AGE_STRUCTURE.map((a) => [a.label, a.pct]), {
      type: 'bar', color: RED, yFormat: (v) => `${Math.round(v)}%`, yMax: 80, yLabel: '% of population',
    });
    donut($('#chart-religion'), RELIGION, { centerLabel: '2024' });
    drawn.add('people');
  }
  if (view === 'economy' && !drawn.has('economy')) {
    drawGdp();
    donut($('#chart-sectors'), SECTORS, { centerLabel: 'GDP' });
    lineOrBarChart($('#chart-inflation'), INFLATION_SERIES, {
      type: 'bar', color: '#b45309', yFormat: (v) => `${v.toFixed(1)}%`, yMax: 6, yLabel: '%',
    });
    lineOrBarChart($('#chart-unemployment'), UNEMPLOYMENT_SERIES, {
      type: 'bar', color: '#0f766e', yFormat: (v) => `${v.toFixed(1)}%`, yMax: 8, yLabel: '%',
    });
    drawn.add('economy');
  }
  if (view === 'provinces' && !drawn.has('provinces')) {
    const top10 = [...PROVINCES].sort((a, b) => b.population - a.population).slice(0, 10);
    horizontalBars($('#chart-top10'), top10.map((p) => ({ label: p.name, value: p.population })), {
      valueFormat: (v) => `${fmt(v)}M`,
    });
    drawn.add('provinces');
  }
}

function drawGdp() {
  const series = gdpMeasure === 'total' ? GDP_SERIES : GDP_PER_CAPITA_SERIES;
  const title = $('#gdp-chart-title');
  if (gdpMeasure === 'total') {
    title.textContent = 'Nominal GDP (USD trillion)';
    lineOrBarChart($('#chart-gdp'), series, {
      type: gdpType, yFormat: (v) => `$${v.toFixed(2)}T`, yLabel: 'USD trillion',
    });
  } else {
    title.textContent = 'GDP per capita (USD)';
    lineOrBarChart($('#chart-gdp'), series, {
      type: gdpType, yFormat: (v) => `$${fmtInt(Math.round(v))}`, yLabel: 'USD',
    });
  }
}

// ---------------------------------------------------------------------------
// chart toggles
// ---------------------------------------------------------------------------
$$('.toggle button[data-chart]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const group = btn.closest('.toggle');
    $$('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    if (btn.dataset.chart === 'pop') {
      popType = btn.dataset.type;
      drawn.delete('pop');
      drawViewCharts('overview');
    } else if (btn.dataset.chart === 'gdp') {
      gdpType = btn.dataset.type;
      drawGdp();
    }
  });
});

$$('.toggle button[data-gdp]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const group = btn.closest('.toggle');
    $$('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    gdpMeasure = btn.dataset.gdp;
    drawGdp();
  });
});

// ---------------------------------------------------------------------------
// Provinces: table (search + sort), selector + detail card
// ---------------------------------------------------------------------------
const density = (p) => (p.population * 1e6) / p.area;
let sortKey = 'population';
let sortDir = -1; // population desc by default
let selectedProvince = 'West Java';

function renderProvinceOptions() {
  const select = $('#province-select');
  select.innerHTML = [...PROVINCES]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => `<option value="${p.name}"${p.name === selectedProvince ? ' selected' : ''}>${p.name}</option>`)
    .join('');
}

function renderDetail() {
  const p = PROVINCES.find((x) => x.name === selectedProvince) ?? PROVINCES[0];
  const share = ((p.population / HEADLINE.populationMillions) * 100);
  $('#province-detail').innerHTML = `
    <h3>${p.name}</h3>
    <p class="capital">Capital: ${p.capital}</p>
    <dl>
      <div><dt>Population</dt><dd>${fmt(p.population)}M <small>(${fmt(share)}% of Indonesia)</small></dd></div>
      <div><dt>Area</dt><dd>${fmtInt(p.area)} <small>km²</small></dd></div>
      <div><dt>Density</dt><dd>${fmtInt(Math.round(density(p)))} <small>/km²</small></dd></div>
      <div><dt>Capital</dt><dd style="font-size:16px">${p.capital}</dd></div>
    </dl>`;
  // highlight the row in the table too
  $$('#province-tbody tr').forEach((tr) => {
    tr.classList.toggle('selected-row', tr.dataset.province === p.name);
  });
}

function renderTable() {
  const q = $('#province-search').value.trim().toLowerCase();
  let rows = PROVINCES.filter((p) =>
    !q || p.name.toLowerCase().includes(q) || p.capital.toLowerCase().includes(q));
  const keyFn = {
    name: (p) => p.name,
    capital: (p) => p.capital,
    population: (p) => p.population,
    area: (p) => p.area,
    density: (p) => density(p),
  }[sortKey];
  rows = [...rows].sort((a, b) => {
    const av = keyFn(a), bv = keyFn(b);
    const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
    return cmp * sortDir;
  });
  $('#province-tbody').innerHTML = rows.map((p) => `
    <tr data-province="${p.name}">
      <td><strong>${p.name}</strong></td>
      <td>${p.capital}</td>
      <td class="num">${fmt(p.population)}</td>
      <td class="num">${fmtInt(p.area)}</td>
      <td class="num">${fmtInt(Math.round(density(p)))}</td>
    </tr>`).join('');
  $('#province-count').textContent =
    q ? `${rows.length} of 38 provinces match “${$('#province-search').value.trim()}”.`
      : 'Showing all 38 provinces.';
  // arrows on the sorted column
  $$('th button .arrow').forEach((el) => {
    el.textContent = el.dataset.arrow === sortKey ? (sortDir === 1 ? '▲' : '▼') : '';
  });
  renderDetail();
}

$('#province-search').addEventListener('input', renderTable);
$('#province-select').addEventListener('change', (e) => {
  selectedProvince = e.target.value;
  renderDetail();
});
$$('#province-table th button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.sort;
    if (sortKey === key) sortDir *= -1;
    else { sortKey = key; sortDir = key === 'name' || key === 'capital' ? 1 : -1; }
    renderTable();
  });
});

// clicking a table row selects that province
$('#province-tbody').addEventListener('click', (e) => {
  const tr = e.target.closest('tr');
  if (!tr) return;
  selectedProvince = tr.dataset.province;
  $('#province-select').value = selectedProvince;
  renderDetail();
});

// ---------------------------------------------------------------------------
// boot
// ---------------------------------------------------------------------------
renderTiles();
renderBarList($('#island-bars'), ISLAND_GROUPS.map((g) => ({
  label: g.label, value: g.millions, display: `${fmt(g.millions)}M`,
})));
renderBarList($('#export-bars'), TOP_EXPORTS.map((t) => ({
  label: t.commodity, value: t.sharePct, display: `${fmt(t.sharePct)}%`,
})));
$('#sector-legend').innerHTML = SECTORS.map((s, i) =>
  `<span><span class="sw" style="background:${PALETTE[i % PALETTE.length]}"></span>${s.label} ${s.pct}%</span>`).join('');
renderProvinceOptions();
renderTable();
showView(currentView());
