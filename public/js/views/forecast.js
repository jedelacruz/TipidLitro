// Price Watch: a plain answer first ("next Tuesday, gasoline likely down ₱1.75"), with the
// drivers, charts, accuracy and method in collapsible sections below.
import { SERIES_COLORS, api, clear, empty, fmt, h, icon, illustration, loading, makeChart } from '../lib.js';
import { MASCOT_NAME, mascot } from '../media.js';
import { pageHeader, section, term, tip } from '../ui.js';

const NAMES = { GASOLINE: 'Gasoline', DIESEL: 'Diesel', KEROSENE: 'Kerosene' };
const HELP = {
  intro: 'Philippine pump prices change every Tuesday. Price Watch estimates next Tuesday\'s change so you can decide whether to fill up now or wait.',
  steps: [
    'Read the answer at the top: whether prices will likely go up or down, and by about how much per liter.',
    'Follow the tip: fill up before Tuesday if a hike is coming, or wait for a rollback if your tank allows.',
    'On Monday, oil companies announce the official numbers; Price Watch switches to those automatically.',
    'Curious why? Open "What is driving it" and "How accurate is this?".',
  ],
  terms: ['rollback', 'adjustment', 'brent', 'mops', 'confidence', 'pressure'],
};

export async function render(root) {
  const charts = [];
  root.append(pageHeader({ title: 'Price Watch', subtitle: 'Will pump prices go up or down next Tuesday?', help: HELP }));
  const body = h('div', { class: 'cards-gap' }, loading('Checking oil prices and past adjustments…'));
  root.append(body);

  let f; let market;
  try { [f, market] = await Promise.all([api('/forecast'), api('/market?days=150')]); } catch (e) {
    clear(body).append(h('div', { class: 'card' }, empty(navigator.onLine ? 'error' : 'offline', 'The estimate isn\'t ready yet', `${e.message} It needs a few weeks of DOE adjustment notices and oil prices. Try again later.`, null, { mascot: 'thinking' })));
    return undefined;
  }
  clear(body);

  const daysLeft = Math.max(0, Math.round((new Date(`${f.targetWeekStart}T06:00:00+08:00`) - Date.now()) / 86400000));
  const when = fmt.date(f.targetWeekStart, { weekday: 'long', month: 'long', day: 'numeric' });
  const value = (p) => p.announced ?? p.estimate;
  const word = (v) => (v > 0.05 ? 'up' : v < -0.05 ? 'down' : 'about the same');
  const gas = f.products.find((p) => p.product === 'GASOLINE'); const dsl = f.products.find((p) => p.product === 'DIESEL');
  const announced = f.products.some((p) => p.announced != null);

  // The verdict: one plain answer, hosted by the mascot.
  const tips = [gas, dsl].filter(Boolean);
  const verdict = tips.some((p) => p.advice.action === 'fill_now') ? 'fill_now' : tips.length && tips.every((p) => p.advice.action === 'wait') ? 'wait' : 'neutral';
  const lead = tips.find((p) => p.advice.action === verdict) || tips[0];
  const V = {
    fill_now: { title: 'Fill up today', mood: 'worried', art: 'watch-hike' },
    wait: { title: 'Wait for Tuesday', mood: 'happy', art: 'watch-rollback' },
    neutral: { title: 'No big change', mood: 'idle', art: null },
  }[verdict];
  body.append(h('section', { class: `verdict ${verdict}`, 'aria-label': `${MASCOT_NAME}'s verdict` },
    mascot(V.mood, { size: 120, className: 'float pop-in' }),
    h('div', null,
      h('div', { class: 'section-title', style: { margin: '0 0 2px' } }, announced ? 'Announced by oil companies' : `Estimate for ${when}, ${daysLeft === 0 ? 'today' : `in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`}`),
      h('h2', null, V.title),
      h('p', null, lead ? lead.advice.text : 'Prices should stay about where they are.')),
    V.art ? illustration(V.art, { animate: true, className: verdict === 'fill_now' ? 'hike' : 'rollback' }) : h('span')));

  // The numbers, in the pump window
  body.append(h('div', { class: 'card' },
    h('h2', { style: { margin: '0 0 12px' } }, `Next price change: ${when}`),
    h('div', { class: 'pump answer' }, f.products.map((p) => {
      const v = value(p);
      return h('div', { class: 'answer-line' }, h('span', { style: { minWidth: '86px', fontWeight: 600 } }, NAMES[p.product]),
        h('b', { class: `big ${v > 0.05 ? 'up' : v < -0.05 ? 'down' : ''}` }, `${v > 0.05 ? '▲' : v < -0.05 ? '▼' : '≈'} ${fmt.signedPeso(v)}`),
        h('span', { class: 'muted', style: { fontSize: 'var(--fs-sm)' } }, `per liter, likely ${word(v) === 'up' ? 'a hike' : word(v) === 'down' ? 'a rollback' : 'about the same'}`, p.announced == null ? ` (between ${fmt.signedPeso(p.low)} and ${fmt.signedPeso(p.high)})` : ''));
    })),
    tips.map((p) => h('div', { class: `advice ${p.advice.action}`, style: { marginTop: '10px' } },
      icon(p.advice.action === 'fill_now' ? 'fuel' : p.advice.action === 'wait' ? 'calendar' : 'check'),
      h('div', null, h('div', { style: { fontSize: 'var(--fs-xs)', color: 'var(--muted)' } }, `${NAMES[p.product]} tip`), p.advice.text))),
    h('p', { class: 'muted', style: { fontSize: 'var(--fs-xs)', lineHeight: 'var(--lh-xs)', margin: '12px 0 0' } },
      announced ? 'These are the official amounts filed with DOE. ' : ['This is an estimate, not the official number. ', term('confidence', 'Confidence'), `: ${gas?.confidence || 'low'}. Oil companies announce the real change on Monday. `],
      f.basis.lagged ? `Latest free oil data is from ${fmt.date(f.basis.latestBrentDate)}, so treat it as a rough guide.` : '')));

  // What it means at the pump
  body.append(section({ title: 'What it means at the pump (NCR)', icon: 'fuel', desc: 'This week\'s common price and what it becomes if the change happens.' },
    h('div', { class: 'grid cols-3' }, f.products.map((p) => h('div', { class: 'stat' },
      h('div', { class: 'k' }, NAMES[p.product]),
      p.pumps.length ? p.pumps.map((x) => h('div', { class: 'row between', style: { fontSize: 'var(--fs-sm)' } }, h('span', null, x.product === 'RON97_100' ? 'RON97/100' : x.product.replace('_', ' ')), h('span', { class: 'num' }, `${fmt.peso(x.current)} → `, h('b', null, fmt.peso(x.projected))))) : h('div', { class: 's' }, 'No NCR price on file'))))));

  // Drivers
  const b = f.basis; const pr = f.pressure;
  // Which days each average covers, e.g. "Nov 24–28 → Dec 1–5", so every value has its date.
  const md = (d) => fmt.date(d, { month: 'short', day: 'numeric' });
  const span = (a, z) => (a && z ? (a === z ? md(a) : a.slice(0, 7) === z.slice(0, 7) ? `${md(a)}–${Number(z.slice(8, 10))}` : `${md(a)}–${md(z)}`) : null);
  const days = span(b.prevFrom, b.prevTo) && span(b.curFrom, b.curTo) ? `${span(b.prevFrom, b.prevTo)} → ${span(b.curFrom, b.curTo)}` : b.window;
  body.append(section({ title: 'What is driving it', icon: 'trend', desc: 'Pump prices follow world oil prices and the peso, with about a week\'s delay.', collapsible: true, open: false },
    h('table', { class: 'breakdown' }, h('tbody', null,
      h('tr', null, h('td', null, h('span', { class: 'term' }, 'World oil price (Brent)', tip('Average of the latest trading days vs the week before, US dollars per barrel.')), h('small', { class: 'muted' }, `${days}${b.latestBrentDate ? ` · latest price ${fmt.date(b.latestBrentDate)}` : ''}`)), h('td', null, `$${fmt.num(b.brentPrevAvg, 2)} → $${fmt.num(b.brentAvg, 2)}`)),
      h('tr', null, h('td', null, 'US dollar in pesos', h('small', { class: 'muted' }, `${days}${b.latestFxDate ? ` · latest rate ${fmt.date(b.latestFxDate)}` : ''}. A weaker peso makes imported fuel more expensive.`)), h('td', null, `₱${fmt.num(b.fxPrevAvg, 2)} → ₱${fmt.num(b.fxAvg, 2)}`)),
      h('tr', null, h('td', null, 'Crude oil cost per liter', h('small', { class: 'muted' }, 'Brent × USD/PHP ÷ 159 liters in a barrel')), h('td', null, `${fmt.peso(b.crudePhpPerLPrev)} → ${fmt.peso(b.crudePhpPerL)}`)),
      h('tr', null, h('td', null, h('b', null, 'Change in crude cost')), h('td', null, h('b', null, fmt.signedPeso(b.rawDelta)))))),
    pr ? h('div', { style: { marginTop: '14px' } },
      h('div', { class: 'row between', style: { fontSize: 'var(--fs-sm)', marginBottom: '6px' } }, h('b', null, term('pressure', 'News headlines this week')), h('span', { class: 'muted' }, `${pr.up} point up · ${pr.down} point down`)),
      h('div', { class: 'gauge' }, h('div', { class: 'g-up', style: { width: `${pr.up + pr.down ? (pr.up / (pr.up + pr.down)) * 100 : 50}%` } }), h('div', { class: 'g-down', style: { flex: 1 } })),
      h('p', { class: 'chart-caption' }, 'Context only: headlines are not used in the number. ', h('a', { href: '#/news' }, 'Read the news'))) : null));

  const brentCanvas = h('canvas'); const fxCanvas = h('canvas'); const fitCanvas = h('canvas');
  body.append(section({ title: 'Oil price and peso charts', icon: 'trend', desc: 'Last 5 months.', collapsible: true, open: false },
    h('div', { class: 'charts-2' }, h('div', null, h('div', { class: 'section-title' }, 'Brent crude (US$ per barrel)'), h('div', { class: 'chart-box tall' }, brentCanvas)),
      h('div', null, h('div', { class: 'section-title' }, 'US dollar in pesos'), h('div', { class: 'chart-box tall' }, fxCanvas))),
    h('p', { class: 'chart-caption' }, `Source: Brent from EIA/FRED, USD/PHP from Frankfurter, to ${fmt.date(f.basis.latestBrentDate)}.`)));
  body.append(section({ title: 'How accurate is this?', icon: 'info', desc: 'Bars are the real weekly changes; dashed lines are what the model would have said.', collapsible: true, open: false },
    h('div', { class: 'chart-box tall' }, fitCanvas),
    h('p', { class: 'chart-caption' }, `Source: DOE weekly adjustment notices. `, f.products.map((p) => `${NAMES[p.product]}: ${p.calibration.calibrated ? `learned from ${p.calibration.n} weeks, usually within ±₱${p.calibration.rmse}` : 'not enough history yet'}`).join(' · '))));
  body.append(section({ title: 'How we estimate', icon: 'info', collapsible: true, open: false },
    h('div', { style: { fontSize: 'var(--fs-sm)', maxWidth: '72ch' } },
      h('p', null, 'Oil companies set Tuesday\'s change from the previous week\'s average Singapore fuel prices (MOPS). MOPS is paid data, so TipidLitro uses the free Brent crude price and the USD/PHP rate instead.'),
      h('p', null, 'We compare this week\'s crude cost per liter with last week\'s, then adjust using what actually happened in past weeks (a simple model per fuel, learned from DOE\'s adjustment notices). The range shows the model\'s typical error.'),
      h('p', null, 'Gasoline and diesel do not always follow crude: taxes, subsidies and refinery issues can change things. On Monday the official numbers replace this estimate.'))));

  // Charts in collapsed sections are built the first time the section opens (so they size correctly).
  const ws = [...new Set(f.history.map((x) => x.weekStart))];
  const pick = (w, p, k) => f.history.find((x) => x.weekStart === w && x.product === p)?.[k] ?? null;
  const lazy = (canvas, build) => {
    const det = canvas.closest('details');
    const make = () => { if (!canvas.dataset.done) { canvas.dataset.done = '1'; charts.push(build()); } };
    if (!det || det.open) make(); else det.addEventListener('toggle', () => { if (det.open) make(); });
  };
  lazy(fitCanvas, () => makeChart(fitCanvas, {
    type: 'bar',
    data: {
      labels: ws.map((w) => fmt.date(w, { month: 'short', day: 'numeric' })),
      datasets: [
        { type: 'bar', label: 'Gasoline (actual)', data: ws.map((w) => pick(w, 'GASOLINE', 'actual')), backgroundColor: `${SERIES_COLORS[0]}cc`, borderRadius: 4 },
        { type: 'line', label: 'Gasoline (model)', data: ws.map((w) => pick(w, 'GASOLINE', 'predicted')), borderColor: SERIES_COLORS[0], borderDash: [5, 4], pointRadius: 3 },
        { type: 'bar', label: 'Diesel (actual)', data: ws.map((w) => pick(w, 'DIESEL', 'actual')), backgroundColor: `${SERIES_COLORS[1]}cc`, borderRadius: 4 },
        { type: 'line', label: 'Diesel (model)', data: ws.map((w) => pick(w, 'DIESEL', 'predicted')), borderColor: SERIES_COLORS[1], borderDash: [5, 4], pointRadius: 3 },
      ],
    },
    options: { scales: { y: { title: { display: true, text: '₱ per liter' } } } },
  }));
  const line = (canvas, rows, label, color, prefix) => lazy(canvas, () => makeChart(canvas, {
    type: 'line',
    data: { labels: rows.map((r) => fmt.date(r.date, { month: 'short', day: 'numeric' })), datasets: [{ label, data: rows.map((r) => r.value), borderColor: color, backgroundColor: color, pointRadius: 0, tension: 0.2, borderWidth: 2 }] },
    options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `${prefix}${fmt.num(c.raw, 2)}` } } }, scales: { x: { ticks: { maxTicksLimit: 8 } } } },
  }));
  line(brentCanvas, market.brent, 'Brent', SERIES_COLORS[0], '$');
  line(fxCanvas, market.usdphp, 'USD/PHP', SERIES_COLORS[3], '₱');

  return () => charts.forEach((c) => c.destroy());
}
