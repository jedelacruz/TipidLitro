// App shell: routing, header (auth, theme, notifications, mobile menu), live price ticker,
// "new DOE prices" banner, chat widget.
import { $, $$, api, clear, dropdown, emit, empty, fmt, h, icon, parseHash, revealIn, skeleton, slideIndicator, splitWords, state, store, toast, vendorsReady } from './lib.js';
import { initChat } from './chat.js';

// Leaflet's stylesheet is only needed by the map, so it loads without blocking the first paint.
document.head.append(h('link', { rel: 'stylesheet', href: '/vendor/leaflet/leaflet.css' }));

const VIEWS = {
  home: () => import('./views/home.js'),
  signin: () => import('./views/auth.js'),
  signup: () => import('./views/auth.js'),
  notfound: () => Promise.resolve({ render: renderNotFound }),
  plan: () => import('./views/planner.js'),
  prices: () => import('./views/prices.js'),
  watch: () => import('./views/forecast.js'),
  stations: () => import('./views/stations.js'),
  news: () => import('./views/news.js'),
  garage: () => import('./views/garage.js'),
  admin: () => import('./views/admin.js'),
  about: () => import('./views/about.js'),
};
// Which deferred vendor script each page needs before it can draw. The planner only needs the map at
// first (it waits for Chart.js itself before drawing a result), so it is not held up by Chart.js.
const NEEDS = { plan: ['L'], stations: ['L'], news: [], about: [], home: [], signin: [], signup: [], notfound: [] };
const TITLES = { home: 'Fuel cost before you go', signin: 'Sign in', signup: 'Create account', notfound: 'Page not found', plan: 'Trip Planner', prices: 'Fuel Prices', watch: 'Price Watch', stations: 'Stations', news: 'Fuel News', garage: 'My Garage', admin: 'Integration Monitor', about: 'Help' };

let cleanup = null;
let currentRoute = null;
let renderSeq = 0;

function renderNotFound(root) {
  root.append(h('div', { class: 'card', style: { maxWidth: '640px', margin: '24px auto' } }, empty('not-found', 'This page doesn\'t exist', 'The link may be old or mistyped. The Trip Planner and this week\'s prices are one tap away.',
    h('div', { class: 'row', style: { justifyContent: 'center' } }, h('a', { class: 'btn primary', href: '#/plan' }, 'Plan a trip'), h('a', { class: 'btn', href: '#/prices' }, 'See today\'s prices')))));
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let firstRender = true;
let currentShown = null;
async function render() {
  let { route, params } = parseHash();
  // An empty hash: first-time visitors get the landing page, returning visitors the planner.
  if (!location.hash.replace(/^#\/?/, '')) route = store.get('visited') ? 'plan' : 'home';
  const name = VIEWS[route] ? route : 'notfound';
  const seq = ++renderSeq;
  currentRoute = name;
  if (typeof cleanup === 'function') { try { cleanup(); } catch { /* ignore */ } }
  cleanup = null;
  $$('[data-route]').forEach((a) => { const on = a.dataset.route === name; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.classList.toggle('route-plan', name === 'plan');
  document.body.dataset.route = name;
  // Each view gets a fresh container: if the user navigates away while a view is still loading,
  // its late updates land in a detached node instead of the new page.
  const root = h('div', { class: 'view' });
  try {
    const [mod] = await Promise.all([VIEWS[name](), vendorsReady(NEEDS[name] || ['Chart'])]);
    if (seq !== renderSeq) return; // a newer navigation started meanwhile
    // A short cross-fade between pages where the browser supports View Transitions; a plain swap otherwise.
    const changed = name !== currentShown; currentShown = name;
    const swap = () => { clear($('#main')).append(root); if (changed) window.scrollTo(0, 0); };
    if (!firstRender && document.startViewTransition && !reducedMotion()) await document.startViewTransition(swap).updateCallbackDone.catch(swap);
    else swap();
    const rendering = mod.render(root, params, { route: name });
    if (firstRender) { firstRender = false; Promise.resolve(rendering).finally(() => window.tlSplashDone?.()); }
    const done = await rendering;
    // A newer navigation replaced this page while it loaded: tidy it up and leave the title alone.
    if (seq !== renderSeq) { if (typeof done === 'function') { try { done(); } catch { /* ignore */ } } return; }
    cleanup = done;
    root.querySelectorAll('.page-head h1').forEach((el) => { const btn = el.querySelector('.help-btn'); if (btn) btn.remove(); splitWords(el); if (btn) el.append(btn); });
    revealIn(root);
  } catch (err) {
    if (!root.isConnected) clear($('#main')).append(root);
    window.tlSplashDone?.();
    console.error(err);
    root.append(h('div', { class: 'card' }, empty('error', 'This page didn\'t load', `${err.message} Check your connection, then reload the page.`, h('button', { class: 'btn primary', type: 'button', onClick: () => location.reload() }, 'Reload'))));
  }
  document.title = `${TITLES[name]} · TipidLitro`;
  store.set('visited', true);
}

// Views update their own query string with history.replaceState (no event), so every hashchange
// is a real navigation: links, back/forward, or a pasted share link.
window.addEventListener('hashchange', render);
export function navigate(hash) { history.pushState(null, '', hash); render(); }
window.tlNavigate = navigate;

// ---------------------------------------------------------------- theme
// Light is the default; dark is opt-in and remembered (applied before first paint by js/theme-init.js).
const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
function applyThemeIcon() {
  clear($('#themeBtn .icon-btn')).append(icon(isDark() ? 'sun' : 'moon'));
  $('#themeBtn').setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark() ? '#0B1515' : '#EAEEEE');
}
$('#themeBtn').addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
  try { localStorage.setItem('tl.theme', next); } catch { /* ignore */ }
  applyThemeIcon();
  emit('theme');
  render(); // charts and map tiles pick up the new colors
});
$$('[data-icon]').forEach((el) => el.replaceWith(icon(el.dataset.icon)));
applyThemeIcon();
$('#refreshBtn').addEventListener('click', async () => { await refreshTicker(); render(); toast('Prices refreshed'); });

// Segmented toggles and the bottom nav get a sliding orange indicator, wherever they appear.
const attachIndicators = (node) => { if (node.querySelectorAll) node.querySelectorAll('.seg:not(.veh-cats):not(.has-ind)').forEach((t) => slideIndicator(t)); };
new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(attachIndicators); }).observe(document.body, { childList: true, subtree: true });
slideIndicator($('.bottomnav'));

// ---------------------------------------------------------------- mobile "more" menu
function renderMoreMenu() {
  const box = clear($('#moreBox'));
  const links = [
    ['plan', 'Trip Planner', 'Fuel cost of any trip'], ['prices', 'Fuel Prices', 'This week and history since 2017'], ['watch', 'Price Watch', 'Next Tuesday\'s price change'],
    ['stations', 'Stations', 'Cheapest station near you'], ['news', 'News', 'Why prices are moving'], ['garage', 'My Garage', 'Vehicles, budget, alerts'], ['about', 'Help', 'FAQ, glossary, how it works'],
  ];
  if (state.user?.role === 'admin') links.push(['admin', 'Integration Monitor', 'Admin dashboard']);
  box.append(dropdown(h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Menu', title: 'Menu' }, icon('menu')), (menu, close) => {
    for (const [r, label, desc] of links) menu.append(h('a', { href: `#/${r}`, onClick: close }, h('span', null, label, h('small', null, desc))));
  }, { align: 'right' }));
}

// ---------------------------------------------------------------- auth
export function renderUserBox() {
  const box = clear($('#userBox'));
  renderMoreMenu();
  renderBell();
  if (!state.user) {
    const next = encodeURIComponent(location.hash.replace(/^#\/?/, '') || 'plan');
    box.append(h('div', { class: 'auth-btns' },
      h('a', { class: 'btn small ghost', href: `#/signin?next=${next}` }, 'Sign in'),
      h('a', { class: 'btn small primary', href: `#/signup?next=${next}` }, 'Sign up')));
    return;
  }
  const initials = state.user.name.split(/\s+/).map((s) => s[0]).join('').slice(0, 2).toUpperCase();
  box.append(h('div', { class: 'user-chip' },
    dropdown(h('button', { class: 'avatar', type: 'button', title: state.user.name, 'aria-label': `Account menu for ${state.user.name}` }, initials), (menu, close) => {
      // h() skips null children; the browser's own append() would print the text "null" (admin link for non-admins).
      menu.append(...[
        h('div', { class: 'who' }, h('b', null, state.user.name), h('small', null, state.user.email)),
        h('hr'),
        h('a', { href: '#/garage', onClick: close }, icon('car'), 'My Garage'),
        h('a', { href: '#/garage?tab=alerts', onClick: close }, icon('bell'), 'Price alerts'),
        state.user.role === 'admin' ? h('a', { href: '#/admin', onClick: close }, icon('gear'), 'Integration Monitor') : null,
        h('button', { type: 'button', onClick: async () => {
          close();
          await api('/auth/logout', { method: 'POST' });
          state.user = null; renderUserBox(); emit('auth'); toast('Signed out');
          if (['garage', 'admin'].includes(currentRoute)) render();
        } }, icon('x'), 'Sign out'),
      ].filter(Boolean));
    }, { align: 'right' })));
}

/**
 * Sign-in is a full page now (#/signin, #/signup). Kept for callers like "Save trip": it opens the page
 * with ?next=<current route>, and the page brings the visitor back there after signing in.
 * Resolves to null because the current page is left; the action can be repeated after returning.
 */
export async function authDialog(mode = 'login') {
  const next = encodeURIComponent(location.hash.replace(/^#\/?/, '') || 'plan');
  location.hash = `#/${mode === 'register' ? 'signup' : 'signin'}?next=${next}`;
  return null;
}
/** Called by the auth page after a successful sign-in or sign-up. */
export function onSignedIn(user) {
  state.user = user; renderUserBox(); emit('auth');
  toast(`Welcome, ${user.name.split(' ')[0]}!`, 'info', 3200, { mascot: 'wave' });
}
window.tlAuth = authDialog;

// ---------------------------------------------------------------- notifications
let bellTimer = null;
let lastUnreadIds = new Set(store.get('seenNotifs', []));
async function renderBell() {
  const box = clear($('#bellBox'));
  clearTimeout(bellTimer);
  if (!state.user) return;
  let data = { unread: 0, items: [] };
  try { data = await api('/me/notifications'); } catch { return; }
  const btn = h('button', { class: 'icon-btn bell', type: 'button', 'aria-label': `Notifications (${data.unread} unread)`, title: 'Notifications' }, icon('bell'), data.unread ? h('span', { class: 'count' }, String(data.unread)) : null);
  box.append(dropdown(btn, (menu) => {
    menu.classList.add('notif-list');
    if (!data.items.length) menu.append(h('div', { class: 'notif muted' }, 'No notifications yet. Set price alerts in My Garage → Alerts.'));
    for (const n of data.items) {
      menu.append(h(n.link ? 'a' : 'div', { class: `notif ${n.read_at ? '' : 'unread'}`, href: n.link || undefined, style: { display: 'block' } },
        h('b', null, n.title), n.body ? h('span', { class: 'muted' }, n.body) : null, h('small', { class: 'faint', style: { display: 'block' } }, fmt.ago(n.created_at))));
    }
    menu.append(h('hr'), h('a', { href: '#/garage?tab=alerts' }, icon('bell'), 'Manage price alerts'));
    if (data.unread) api('/me/notifications/read', { method: 'POST' }).then(() => { btn.querySelector('.count')?.remove(); }).catch(() => {});
  }, { align: 'right' }));
  // Desktop notification for anything new since last time (only if the user allowed it).
  const fresh = data.items.filter((n) => !n.read_at && !lastUnreadIds.has(n.id));
  if (fresh.length && 'Notification' in window && Notification.permission === 'granted') {
    for (const n of fresh.slice(0, 3)) { try { new Notification(n.title, { body: n.body || '', icon: '/icon-192.png' }); } catch { /* unsupported */ } }
  }
  lastUnreadIds = new Set(data.items.map((n) => n.id));
  store.set('seenNotifs', [...lastUnreadIds]);
  bellTimer = setTimeout(renderBell, 2 * 60 * 1000);
}

// ---------------------------------------------------------------- ticker + "new prices" banner
let tickerTimer = null;
const BANNER = $('#updateBanner'); // lives inside the ticker row, so "New from DOE" never shifts the page
async function refreshTicker() {
  const el = $('#ticker');
  try {
    const [sum, status] = await Promise.all([api('/prices/summary'), api('/status')]);
    state.status = status;
    const ncr = sum.regions.find((r) => r.region === 'NCR');
    clear(el).append(BANNER);
    if (!ncr?.weekStart) {
      el.append(h('span', { class: 'tk' }, skeleton('40px', 10), 'Getting the latest DOE pump prices. The first run takes about a minute.'));
      clearTimeout(tickerTimer); tickerTimer = setTimeout(refreshTicker, 15000);
      return;
    }
    el.append(h('span', { class: 'tk' }, icon('fuel'), h('b', null, 'NCR'), `week of ${fmt.week(ncr.weekStart, ncr.weekEnd)}`));
    for (const p of ncr.products.filter((x) => ['RON91', 'RON95', 'DIESEL'].includes(x.product))) {
      el.append(h('span', { class: 'sep' }, '|'), h('span', { class: 'tk' }, ({ RON91: 'RON91', RON95: 'RON95', DIESEL: 'Diesel' })[p.product], h('b', { class: 'num' }, fmt.peso(p.common))));
    }
    const adj = sum.latestAdjustment;
    if (adj) {
      el.append(h('span', { class: 'sep' }, '|'), h('span', { class: 'tk' }, `Adjustment ${fmt.date(adj.weekStart, { month: 'short', day: 'numeric' })}:`));
      for (const [k, label] of [['GASOLINE', 'Gas'], ['DIESEL', 'Diesel'], ['KEROSENE', 'Kero']]) {
        if (adj[k] == null) continue;
        el.append(h('span', { class: 'tk' }, label, h('b', { class: adj[k] > 0 ? 'up' : adj[k] < 0 ? 'down' : '' }, `${adj[k] > 0 ? '▲ ' : adj[k] < 0 ? '▼ ' : ''}${fmt.peso(Math.abs(adj[k]))}`)));
      }
    }
    if (status.doe?.checkedAt) el.append(h('span', { class: 'sep' }, '|'), h('span', { class: 'tk faint', title: 'TipidLitro checks the DOE website every hour' }, `DOE checked ${fmt.ago(status.doe.checkedAt)}`));
    if (ncr.stale) el.append(h('span', { class: 'badge amber' }, `${ncr.ageDays} days old`));
    showUpdateBanner(sum, status);
    clearTimeout(tickerTimer); tickerTimer = setTimeout(refreshTicker, 10 * 60 * 1000);
  } catch (e) {
    clear(el).append(BANNER, h('span', { class: 'tk' }, icon('alert'), navigator.onLine ? `Prices aren't loading right now (${e.message}). Retrying in 30 seconds.` : 'You\'re offline. Showing the last saved prices.'));
    clearTimeout(tickerTimer); tickerTimer = setTimeout(refreshTicker, 30000);
  }
}

/** Tells returning visitors when DOE published something new since their last visit. */
function showUpdateBanner(sum, status) {
  const box = clear($('#updateBanner'));
  const key = `${status.doe?.latestNcrWeek || ''}|${status.doe?.latestAdjustment || ''}`;
  const seen = store.get('seenData', null);
  if (seen === null) { store.set('seenData', key); return; } // first visit: nothing is "new" yet
  if (seen === key) return;
  const [seenNcr, seenAdj] = seen.split('|');
  const parts = [];
  const ncr = sum.regions.find((r) => r.region === 'NCR');
  if (status.doe.latestNcrWeek && status.doe.latestNcrWeek !== seenNcr && ncr) {
    const pick = ncr.products.filter((p) => ['RON91', 'DIESEL'].includes(p.product)).map((p) => `${p.product === 'RON91' ? 'RON91' : 'Diesel'} ${fmt.peso(p.common)}${p.change ? ` (${p.change > 0 ? '▲' : '▼'}${Math.abs(p.change).toFixed(2)})` : ''}`);
    parts.push(`NCR prices for ${fmt.week(ncr.weekStart, ncr.weekEnd)}: ${pick.join(', ')}`);
  }
  const adj = sum.latestAdjustment;
  if (status.doe.latestAdjustment && status.doe.latestAdjustment !== seenAdj && adj) {
    parts.push(`adjustment from ${fmt.date(adj.weekStart, { month: 'short', day: 'numeric' })}: gasoline ${fmt.signedPeso(adj.GASOLINE)}, diesel ${fmt.signedPeso(adj.DIESEL)}`);
  }
  if (!parts.length) { store.set('seenData', key); return; }
  const dismiss = () => { store.set('seenData', key); clear(box); };
  box.append(h('div', { class: 'update-banner', role: 'status' }, icon('bell'), h('span', null, h('b', null, 'New from DOE: '), parts.join(' · ')), h('span', { class: 'spacer' }),
    h('a', { class: 'btn small primary', href: '#/prices', onClick: dismiss }, 'See prices'), h('button', { class: 'btn small ghost', type: 'button', onClick: dismiss }, 'Dismiss')));
}
window.tlRefreshTicker = refreshTicker;

// ---------------------------------------------------------------- boot
async function boot() {
  // Account and vehicle presets load together, so the first page isn't held up by two round trips.
  const [user, presets] = await Promise.all([api('/auth/me').catch(() => null), api('/vehicles').catch(() => [])]);
  state.user = user; state.presets = presets;
  renderUserBox();
  refreshTicker();
  initChat($('#chatRoot'));
  await render();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}
boot();
