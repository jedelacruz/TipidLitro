// Landing page (#/home): what TipidLitro does, this week's real DOE adjustment, the features, how it works,
// where the prices come from (only what README.md states), a video slot, FAQ and the footer.
// First-time visitors with an empty hash land here; returning visitors go straight to the planner.
import { api, clear, countUp, fmt, h, icon, illustration, revealIn, skeleton, splitWords } from '../lib.js';
import { hasMedia, mascot, mediaImg, mediaReady, mediaVideo } from '../media.js';
import { FAQ } from './about.js';

const FEATURES = [
  ['plan', 'route', 'Trip Planner', 'The peso cost of any trip, from this week\'s DOE price for your city. Traffic, hills and weather included.', 'featurePlanner', 'Plan a trip'],
  ['prices', 'fuel', 'Fuel Prices', 'This week\'s pump prices by region, city and brand, and every week back to 2017.', 'featurePrices', 'See prices'],
  ['watch', 'trend', 'Price Watch', 'Next Tuesday\'s likely rollback or hike, with the oil and peso movements behind it.', 'featureWatch', 'Open Price Watch'],
  ['stations', 'pin', 'Stations', 'Stations near you ranked by true cost: the fill-up plus the fuel to get there and back.', 'featureStations', 'Find stations'],
  ['garage', 'bell', 'Garage & alerts', 'Save your vehicles and trips, set a monthly budget, and get alerts when prices move.', 'featureGarage', 'Open My Garage'],
  ['chat', 'chat', 'Ask Litro', 'Ask in English or Taglish: "Magkano from Cubao to Tagaytay by Click?"', 'featureChat', 'Ask a question'],
];

const STEPS = [
  ['tour-where', 'Say where you\'re going', 'Type a place, use your location, or tap the map. Add stops if you pass by somewhere.'],
  ['tour-vehicle', 'Pick what you drive', 'Motorcycles, cars, jeepneys and EVs come with typical km/L. Know your own? Enter it.'],
  ['tour-result', 'Get the peso total', 'One number first, then every assumption: price, route, traffic, hills, weather.'],
];

// Only facts stated in README.md (data sources and how fresh they are).
const TRUST = [
  ['shield', 'Official DOE pump prices', 'From the Department of Energy\'s weekly price monitoring reports, every week back to January 2017.'],
  ['clock', 'Checked every hour', 'TipidLitro checks DOE for new NCR prices and adjustment notices every hour, and regional reports every 12 hours. A new report is usually in within 1–2 hours of DOE posting it.'],
  ['pin', 'Priced for your city', 'Your starting point picks the NCR city price. Stations use DOE brand ranges for that city, or prices other users reported in the last 14 days.'],
  ['info', 'Every assumption shown', 'Each estimate lists the price week, the route, and each adjustment for traffic, hills and weather, so you can check the math.'],
];

const curve = () => { const el = h('div', { class: 'curve', 'aria-hidden': 'true' }); el.innerHTML = '<svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0 120V70C260 18 560 0 820 26s460 64 620 34v60z" fill="currentColor"/></svg>'; return el; };

export async function render(root) {
  await mediaReady;
  const heroArt = hasMedia('landingHeroPhoto')
    ? mediaImg('landingHeroPhoto', { className: 'scene', lazy: false })
    : illustration('landing-hero', { className: 'scene', animate: true, ratio: '480 / 300' });
  const strip = h('div', { class: 'live-strip', 'aria-live': 'polite' },
    h('div', { class: 't' }, icon('bell'), 'This week\'s DOE adjustment'),
    h('div', { class: 'items' }, skeleton('120px', 30), skeleton('120px', 30), skeleton('120px', 30)));

  const hero = h('section', { class: 'hero' },
    h('div', { class: 'ring', 'aria-hidden': 'true' }), curve(),
    h('div', { class: 'hero-in' },
      h('div', null,
        h('h1', null, 'Alamin ang gastos bago bumiyahe.'),
        h('p', { class: 'sub' }, 'Type where you\'re going and what you drive. TipidLitro prices the trip with this week\'s official DOE pump price for your city.'),
        h('div', { class: 'ctas' },
          h('a', { class: 'btn dark', href: '#/plan' }, icon('route'), 'Plan a trip'),
          h('a', { class: 'btn outline-dark', href: '#/prices' }, 'See today\'s prices')),
        h('p', { class: 'src' }, icon('shield'), 'Official DOE weekly prices · free, no sign-up needed')),
      h('div', { class: 'hero-art' }, heroArt,
        // The phone frame shows only once you add a real screenshot (landingPhoneScreen1).
        hasMedia('landingPhoneScreen1') ? h('div', { class: 'phone', 'aria-hidden': 'true' }, mediaImg('landingPhoneScreen1', { lazy: false })) : null,
        h('div', { class: 'hero-mascot' }, mascot('wave', { size: 220, className: 'wave-rock pop-in' })))));

  const head = (title, mood) => h('div', { class: 'sec-head' }, splitWords(h('h2', null, title)), mood ? mascot(mood, { size: 92, className: 'peek' }) : null);
  const features = h('section', { class: 'lp-sec' },
    head('Everything you check before a fill-up', 'thinking'),
    h('p', { class: 'lead' }, 'Six tools that use the same official prices, so the numbers agree everywhere in the app.'),
    h('div', { class: 'feat-grid' }, FEATURES.map(([route, ico, title, text, shot, cta], i) => h('a', {
      class: 'feat reveal-item', style: { '--i': i % 3 }, href: route === 'chat' ? '#/plan' : `#/${route}`,
      onClick: route === 'chat' ? (e) => { e.preventDefault(); document.querySelector('.chat-fab')?.click(); } : undefined,
    }, h('span', { class: 'fi' }, icon(ico)), h('h3', null, title), h('p', null, text), mediaImg(shot, { className: 'shot' }), h('span', { class: 'go' }, cta)))));

  const steps = h('section', { class: 'lp-sec' },
    head('How it works', 'idle'),
    h('p', { class: 'lead' }, 'Three steps, about a minute. Change anything after and the cost updates on its own.'),
    h('div', { class: 'steps' }, STEPS.map(([ill, title, text], i) => h('div', { class: 'step reveal-item', style: { '--i': i } },
      illustration(ill, { animate: true }), h('span', { class: 'n' }, String(i + 1)), h('h3', null, title), h('p', null, text)))));

  const checked = h('p', null, 'New DOE reports usually show up here within 1–2 hours of posting.');
  const trust = h('section', { class: 'lp-sec' },
    head('Prices you can trust', 'happy'),
    h('p', { class: 'lead' }, 'TipidLitro doesn\'t guess pump prices. It reads DOE\'s own reports and tells you which week and which area it used.'),
    h('div', { class: 'trust' },
      h('ul', { class: 'trust-list' }, TRUST.map(([ico, t, d], i) => h('li', { class: 'reveal-item', style: { '--i': i } }, h('span', { class: 'ti' }, icon(ico)), h('div', null, h('b', null, t), h('span', null, d))))),
      hasMedia('landingVideo') ? h('div', null, mediaVideo('landingVideo'), checked)
        : h('div', { class: 'status-card reveal-item', style: { '--i': 2 } }, mascot('happy', { size: 110, className: 'float' }),
          h('div', null, h('b', null, 'Checked against DOE, every hour'), checked, h('a', { class: 'btn small primary', href: '#/prices' }, 'See this week’s prices')))));

  const faq = h('section', { class: 'lp-sec faq' },
    head('Questions people ask', 'thinking'),
    h('div', null, FAQ.map(([q, a], i) => h('details', { class: 'reveal-item', style: { '--i': i } }, h('summary', null, q), h('p', null, a)))));

  root.append(hero, h('div', { class: 'lp' }, strip, features, steps, trust, faq), siteFooter());

  // The hero headline rises in word by word; sections, headings and peeking mascots reveal once on scroll.
  splitWords(hero.querySelector('h1'));
  requestAnimationFrame(() => hero.querySelector('h1').classList.add('in'));
  revealIn(root);

  // Live strip: this week's real adjustment; hidden if prices can't load.
  try {
    const [sum, status] = await Promise.all([api('/prices/summary'), api('/status').catch(() => null)]);
    const adj = sum.latestAdjustment;
    if (!adj) throw new Error('no adjustment yet');
    const keys = [['GASOLINE', 'Gasoline'], ['DIESEL', 'Diesel'], ['KEROSENE', 'Kerosene']].filter(([k]) => adj[k] != null);
    const items = keys.map(([k, label]) => {
      const v = adj[k];
      const num = h('span', { class: 'count-num' }, fmt.peso(0));
      countUp(num, Math.abs(v), (n) => fmt.peso(n), { ms: 900 });
      return h('div', { class: 'item' }, h('span', null, label), h('b', { class: v > 0 ? 'up' : v < 0 ? 'down' : '' }, v > 0 ? '▲ ' : v < 0 ? '▼ ' : '± ', num), h('span', null, '/L'));
    });
    clear(strip.querySelector('.items')).append(...items);
    // Litro reacts to this week's move: happy for a rollback, worried for a hike.
    const net = keys.reduce((a, [k]) => a + adj[k], 0);
    strip.prepend(mascot(net > 0 ? 'worried' : net < 0 ? 'happy' : 'idle', { size: 64, className: 'strip-mascot pop-in' }));
    strip.append(h('span', { class: 'when' }, `From ${fmt.date(adj.weekStart, { weekday: 'short', month: 'short', day: 'numeric' })}`), h('a', { class: 'btn small primary', href: '#/watch' }, 'What\'s next?'));
    if (status?.doe?.checkedAt) checked.textContent = `DOE website last checked ${fmt.ago(status.doe.checkedAt)}. New reports usually show up within 1–2 hours of posting.`;
  } catch { strip.remove(); }
}

/** Site footer for the landing and About pages. */
export function siteFooter() {
  const col = (title, links) => h('div', null, h('h4', null, title), links.map(([href, label]) => h('a', { href }, label)));
  return h('footer', { class: 'site-foot' },
    mascot('celebrate', { size: 96, className: 'foot-mascot float' }),
    h('div', { class: 'cols' },
      h('div', null,
        h('a', { class: 'brand', href: '#/home', style: { marginBottom: '12px' } }, h('img', { class: 'mark', src: '/media/brand/mark.webp', alt: '', width: 38, height: 38 }), h('span', { class: 'wm' }, h('b', null, h('span', null, 'Tipid'), 'Litro'), h('small', null, 'DOE prices · Official data'))),
        h('p', null, 'Trip fuel costs from official Philippine pump prices. A student project for SDG 11: sustainable cities and communities.')),
      col('Use it', [['#/plan', 'Trip Planner'], ['#/prices', 'Fuel Prices'], ['#/watch', 'Price Watch'], ['#/stations', 'Stations']]),
      col('Your account', [['#/garage', 'My Garage'], ['#/garage?tab=alerts', 'Price alerts'], ['#/signin', 'Sign in'], ['#/signup', 'Create account']]),
      h('div', null, h('h4', null, 'Data sources'), h('p', null, 'Department of Energy weekly price monitoring. Maps and stations © OpenStreetMap contributors. Weather by Open-Meteo.'), h('a', { href: '#/about' }, 'Help & how it works'))),
    h('div', { class: 'fine' }, h('span', null, 'Independent app · Not affiliated with the DOE'), h('span', null, 'Estimates only. Actual pump prices and consumption vary.')));
}
