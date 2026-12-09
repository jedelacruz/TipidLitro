// Shared front-end helpers: DOM builder, API client, formatting, toasts, modals, icons, state,
// illustrations, charts and small motion helpers.
import { BRAND_BADGES, brandLogoUrl, mascot } from './media.js';

/** h('div', {class:'x', onClick}, ...children) — children strings become text nodes (XSS-safe). */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'html') el.innerHTML = v; // only for trusted static markup (icons)
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  append(el, children);
  return el;
}
function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const clear = (el) => { while (el.firstChild) el.firstChild.remove(); return el; };

export class ApiError extends Error { constructor(msg, status) { super(msg); this.status = status; } }
export async function api(path, { method = 'GET', body, signal } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method, signal, credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    // The browser only says "Failed to fetch"; tell people what it means.
    throw new ApiError(navigator.onLine === false ? 'You seem to be offline. Check your connection and try again.' : 'We couldn’t reach TipidLitro just now. Check your connection and try again in a moment.', 0);
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  return data;
}

const pesoFmt = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const peso0 = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
export const fmt = {
  peso: (n, dp = 2) => (n == null || Number.isNaN(+n) ? '—' : dp === 0 ? peso0.format(n) : pesoFmt.format(n)),
  num: (n, dp = 1) => (n == null || Number.isNaN(+n) ? '—' : Number(n).toLocaleString('en-PH', { minimumFractionDigits: dp, maximumFractionDigits: dp })),
  int: (n) => (n == null ? '—' : Math.round(n).toLocaleString('en-PH')),
  signedPeso: (n) => (n == null ? '—' : `${n > 0 ? '+' : n < 0 ? '−' : '±'}₱${Math.abs(n).toFixed(2)}`),
  dur: (min) => {
    if (min == null) return '—';
    const m = Math.round(min);
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
  },
  date: (iso, opts = { month: 'short', day: 'numeric', year: 'numeric' }) => (iso ? new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-PH', { ...opts, timeZone: 'UTC' }) : '—'),
  week: (start, end) => {
    if (!start) return '—';
    const s = new Date(`${start}T00:00:00Z`); const e = end ? new Date(`${end}T00:00:00Z`) : null;
    const mo = (d) => d.toLocaleDateString('en-PH', { month: 'short', timeZone: 'UTC' });
    if (!e) return fmt.date(start);
    return s.getUTCMonth() === e.getUTCMonth()
      ? `${mo(s)} ${s.getUTCDate()}–${e.getUTCDate()}, ${e.getUTCFullYear()}`
      : `${mo(s)} ${s.getUTCDate()} – ${mo(e)} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
  },
  ago: (ts) => {
    if (!ts) return '—';
    const t = new Date(String(ts).includes('T') ? ts : `${String(ts).replace(' ', 'T')}Z`);
    const s = (Date.now() - t) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
    return t.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
  },
};

export const PRODUCT_LABELS = {
  RON91: 'RON 91 (Regular)', RON95: 'RON 95 (Premium)', RON97_100: 'RON 97/100', RON97: 'RON 97', RON100: 'RON 100',
  DIESEL: 'Diesel', DIESEL_PLUS: 'Diesel Plus', KEROSENE: 'Kerosene', ELECTRICITY: 'Electricity',
};
export const SHORT_PRODUCT = { RON91: 'RON91', RON95: 'RON95', RON97_100: 'RON97/100', RON97: 'RON97', RON100: 'RON100', DIESEL: 'Diesel', DIESEL_PLUS: 'Diesel+', KEROSENE: 'Kerosene', ELECTRICITY: 'kWh' };
export const REGIONS = ['NCR', 'North Luzon', 'South Luzon', 'Visayas', 'Mindanao'];
const lum = (hex) => {
  const m = String(hex).replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Readable ink (white or dark brown) for text on a colored pin or badge: whichever contrasts more. */
export function inkOn(hex) {
  const L = lum(hex);
  return 1.05 / (L + 0.05) >= (L + 0.05) / (lum('#2A1606') + 0.05) ? '#ffffff' : '#2A1606';
}
/** [background, ink] for a brand-colored pin: darkens the brand color slightly if needed so the label passes AA. */
export function pinColors(hex) {
  let c = String(hex).replace('#', '');
  for (let k = 0; k < 8; k++) {
    const ink = inkOn(`#${c}`);
    const L = lum(`#${c}`);
    const ratio = ink === '#ffffff' ? 1.05 / (L + 0.05) : (L + 0.05) / (lum('#2A1606') + 0.05);
    if (ratio >= 4.5) return [`#${c}`, ink];
    c = [0, 2, 4].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.9).toString(16).padStart(2, '0')).join('');
  }
  return [`#${c}`, '#ffffff'];
}
export const BRAND_COLORS = {
  Petron: '#1d4ed8', Shell: '#e5a000', Caltex: '#d32f2f', Phoenix: '#f97316', Total: '#c2185b', 'Flying V': '#7c3aed', Unioil: '#0e7490',
  Seaoil: '#0284c7', PTT: '#2563eb', Cleanfuel: '#16a34a', Jetti: '#ea580c', 'Petro Gazz': '#be123c', Independent: '#64748b',
};
export const brandColor = (b) => BRAND_COLORS[b] || '#64748b';

/** Toast. type: info | error. opts.mascot: a mascot state shown beside the text (e.g. 'celebrate'). */
export function toast(msg, type = 'info', ms = 3200, opts = {}) {
  const el = h('div', { class: `toast ${type}`, role: type === 'error' ? 'alert' : 'status' }, opts.mascot ? mascot(opts.mascot, { size: 28 }) : null, h('span', null, msg));
  document.getElementById('toasts').append(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 200); }, ms);
}

export function debounce(fn, ms = 300) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

export const store = {
  get(k, def = null) { try { const v = localStorage.getItem(`tl.${k}`); return v == null ? def : JSON.parse(v); } catch { return def; } },
  set(k, v) { try { localStorage.setItem(`tl.${k}`, JSON.stringify(v)); } catch { /* storage blocked */ } },
};

/** Minimal app-wide state + event bus. */
export const state = { user: null, presets: [], location: null, status: null };
const listeners = new Map();
export const on = (ev, fn) => { if (!listeners.has(ev)) listeners.set(ev, new Set()); listeners.get(ev).add(fn); return () => listeners.get(ev).delete(fn); };
export const emit = (ev, data) => (listeners.get(ev) || []).forEach((fn) => fn(data));

export function modal(title, body, actions = []) {
  return new Promise((resolve) => {
    const close = (v) => { back.remove(); document.removeEventListener('keydown', esc); resolve(v); };
    const esc = (e) => { if (e.key === 'Escape') close(null); };
    const back = h('div', { class: 'modal-back', onClick: (e) => { if (e.target === back) close(null); } },
      h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('h3', null, title), body,
        h('div', { class: 'actions' }, actions.map((a) => h('button', { class: `btn ${a.primary ? 'primary' : ''}`, type: 'button', onClick: async () => { const v = a.onClick ? await a.onClick() : a.value; if (v !== false) close(v ?? a.value); } }, a.label)))));
    document.body.append(back);
    document.addEventListener('keydown', esc);
    setTimeout(() => back.querySelector('input,select,textarea,button')?.focus(), 30);
  });
}

/** Loading state: the mascot "thinking" next to a short line (no spinner). */
export const loading = (text = 'Loading…') => h('div', { class: 'loading', role: 'status' }, mascot('thinking', { size: 56, className: 'float' }), h('span', null, text));
/** Skeleton block for content that is on its way. */
export const skeleton = (width = '100%', height = 16) => h('div', { class: 'skeleton', style: { width, height: `${height}px` }, 'aria-hidden': 'true' });

/** Illustrations live in public/illustrations/<name>.svg and are inlined so they follow the theme. */
export const ILLUSTRATIONS = new Set(['landing-hero', 'not-found', 'promo-adjust', 'splash-mark', 'planner-hero', 'empty-trips', 'empty-garage', 'empty-alerts', 'empty-stations', 'empty-news', 'empty-prices', 'error', 'offline', 'locked', 'tour-where', 'tour-vehicle', 'tour-result', 'tour-more', 'watch-hike', 'watch-rollback', 'help']);
const svgCache = new Map();
function inlineSvg(url, box) {
  if (!svgCache.has(url)) svgCache.set(url, fetch(url).then((r) => (r.ok ? r.text() : '')).catch(() => ''));
  svgCache.get(url).then((txt) => { if (txt) box.innerHTML = txt; });
  return box;
}
// Animated illustrations pause while off-screen (and never move under reduced motion; see app.css).
const artIo = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => { for (const e of entries) e.target.classList.toggle('paused', !e.isIntersecting); }) : null;
/** Inline illustration. animate: its named parts (wheels, road-dashes, fuel-level…) move. ratio: width / height. */
export function illustration(name, { className = '', decorative = true, animate = false, ratio = '4 / 3' } = {}) {
  const box = h('div', { class: `ill ${animate ? 'anim' : ''} ${className}`, style: { aspectRatio: ratio }, 'aria-hidden': decorative ? 'true' : undefined });
  if (animate && artIo) artIo.observe(box);
  return inlineSvg(`/illustrations/${name}.svg`, box);
}

/** Planner "thinking" state: a pump gauge whose fuel level fills while the trip is worked out. */
export function fuelLoader(text) {
  const box = h('div', { class: 'fuel-loader', role: 'status' });
  box.innerHTML = '<svg viewBox="0 0 46 58" aria-hidden="true"><rect x="3" y="3" width="40" height="52" rx="10" fill="var(--card)" stroke="currentColor" stroke-width="2.5"/><rect x="10" y="10" width="26" height="38" rx="5" fill="var(--well)"/><rect class="fuel-level" x="10" y="10" width="26" height="38" rx="5" fill="var(--brand)"/></svg>';
  box.append(h('p', null, text));
  return box;
}

/** Station brand badge: the brand's logo file if you added one (public/media/brands/<slug>.svg), else colored initials. */
export function brandBadge(brand, { size = '' } = {}) {
  const b = BRAND_BADGES[brand] || BRAND_BADGES.Independent;
  const [bg, ink] = pinColors(b.color);
  const el = h('span', { class: `brand-badge ${size}`, style: { background: bg, color: ink }, title: brand, 'aria-hidden': 'true' });
  const logo = brandLogoUrl(brand);
  if (logo) el.append(h('img', { src: logo, alt: '' })); else el.textContent = b.initials;
  return el;
}

/**
 * Sliding selection indicator for a segmented track (or the bottom nav): one orange pill that moves
 * (transform only) to whichever item has .on / .active. Segments are equal width, so only x changes.
 */
export function slideIndicator(track, itemSel = ':scope > button, :scope > a') {
  if (track.__ind) { track.__ind(); return; }
  const ind = h('span', { class: 'seg-ind no-anim', 'aria-hidden': 'true' });
  track.prepend(ind);
  track.classList.add('has-ind');
  const place = () => {
    const on = [...track.querySelectorAll(itemSel)].find((b) => b.classList.contains('on') || b.classList.contains('active'));
    if (!on || !on.offsetWidth) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '';
    ind.style.setProperty('--ind-w', `${on.offsetWidth}px`);
    ind.style.setProperty('--ind-x', `${on.offsetLeft}px`);
  };
  const settle = () => { ind.classList.add('no-anim'); place(); requestAnimationFrame(() => requestAnimationFrame(() => ind.classList.remove('no-anim'))); };
  new MutationObserver((ms) => { if (ms.some((m) => m.target !== ind)) place(); }).observe(track, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if ('ResizeObserver' in window) new ResizeObserver(settle).observe(track);
  settle();
  track.__ind = place;
}
/** Small line icon for a vehicle (public/illustrations/vehicles/<name>.svg, uses currentColor). */
export function vehicleIcon(name) { return inlineSvg(`/illustrations/vehicles/${name}.svg`, h('span', { class: 'vi', 'aria-hidden': 'true', style: { display: 'block' } })); }
/** Which vehicle icon fits a preset or garage vehicle. */
export function vehicleIconName({ slug = '', category, fuel }) {
  const ev = fuel === 'electric';
  if (category === 'motorcycle') return ev ? 'escooter' : /tmx|raider|barako/.test(slug) ? 'motorbike' : 'scooter';
  if (category === 'tricycle') return ev ? 'etrike' : 'tricycle';
  if (category === 'car') return ev ? 'evcar' : /wigo|mirage|hatch/.test(slug) ? 'hatchback' : 'sedan';
  if (category === 'suv') return ev ? 'evsuv' : 'suv';
  if (category === 'jeepney') return ev ? 'ejeepney' : 'jeepney';
  return ['mpv', 'pickup', 'van', 'truck'].includes(category) ? category : 'custom';
}

/**
 * Empty state: illustration, title, one line of guidance, optional action.
 * ill: an illustration name from ILLUSTRATIONS. opts.mascot adds the mascot (e.g. 'idle').
 */
// Which mascot fits each empty / error state (the mascot replaces the drawing there).
const EMPTY_MOOD = { error: 'worried', offline: 'worried', 'not-found': 'worried', locked: 'thinking', 'empty-trips': 'idle', 'empty-garage': 'idle', 'empty-alerts': 'idle', 'empty-stations': 'thinking', 'empty-news': 'idle', 'empty-prices': 'thinking', 'planner-hero': 'wave' };
export function empty(ill, title, text, action, opts = {}) {
  const mood = opts.mascot || EMPTY_MOOD[ill];
  const art = mood ? mascot(mood, { size: 132, className: 'float pop-in' }) : ILLUSTRATIONS.has(ill) ? illustration(ill, { animate: true }) : null;
  return h('div', { class: 'empty' }, art, h('h3', null, title), text ? h('p', null, text) : null, action || null);
}

/** Wrap each word of a heading in a span so it can rise in word by word (class "split"). */
export function splitWords(el) {
  if (!el || el.dataset.split) return el;
  el.dataset.split = '1';
  el.setAttribute('aria-label', el.textContent.trim());
  const words = [];
  for (const node of [...el.childNodes]) {
    if (node.nodeType !== 3) { words.push(node); continue; }
    node.textContent.split(/(\s+)/).forEach((part) => { if (part) words.push(/^\s+$/.test(part) ? document.createTextNode(part) : part); });
  }
  let i = 0;
  el.replaceChildren(...words.map((w) => (typeof w === 'string' ? h('span', { class: 'w', 'aria-hidden': 'true', style: { '--i': i++ } }, w) : w)));
  el.classList.add('split');
  return el;
}
/** Reveal-on-scroll, once: .split headings, .reveal-once sections and .peek mascots get .in when they enter. */
export function revealIn(root) {
  const els = root.querySelectorAll('.split:not(.in), .reveal-once:not(.in), .reveal-item:not(.in), .peek:not(.in)');
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  els.forEach((e) => io.observe(e));
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Count a number up (250 ms, ease-out). Jumps straight to the end under reduced motion. */
export function countUp(el, to, format, { from = 0, ms = 600 } = {}) {
  if (reduced() || from === to || !Number.isFinite(to)) { el.textContent = format(to); return; }
  const t0 = performance.now();
  const ease = (t) => 1 - (1 - t) ** 3;
  const step = (now) => {
    const t = Math.min(1, (now - t0) / ms);
    el.textContent = format(from + (to - from) * ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  el.textContent = format(from);
  requestAnimationFrame(step);
}
export const alertBox = (level, text) => h('div', { class: `alert ${level}` }, icon(level === 'danger' || level === 'warn' ? 'alert' : 'info'), h('div', null, text));

const ICONS = {
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
  fuel: '<path d="M3 22V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17"/><path d="M2 22h14"/><path d="M15 9h2a2 2 0 0 1 2 2v6a2 2 0 0 0 4 0V8l-3-3"/><path d="M6 8h6"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  car: '<path d="M5 17h14v-5l-2-5H7l-2 5z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/><path d="M5 12h14"/>',
  news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>',
  swap: '<path d="M7 4v16M7 4 4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v4M12 17.5v.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
  leaf: '<path d="M5 21c0-9 6-15 16-16-1 10-7 16-16 16z"/><path d="M5 21 14 12"/>',
  wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l12-4v4M16 13h2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="M12 5l7 12H5z" fill="currentColor" stroke="none"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A16.6 16.6 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  nav: '<path d="M3 11 21 3l-8 18-2-8z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  down: '<path d="M12 19 5 7h14z" fill="currentColor" stroke="none"/>',
};
export function icon(name, cls = '') {
  const s = h('span', { class: 'ico-wrap', 'aria-hidden': 'true' });
  s.innerHTML = `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
  return s;
}

/** Safe mini-markdown for assistant replies: escapes HTML, then **bold**, _italic_ and bullet lines. */
export function renderMarkdown(text) {
  const esc = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inline = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|\s)_(.+?)_(?=\s|$|[.,!?])/g, '$1<em>$2</em>');
  const lines = esc.split(/\r?\n/);
  let html = ''; let inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    const bullet = line.match(/^(?:[•\-*]|\d+\.)\s+(.*)$/);
    if (bullet) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${inline(bullet[1])}</li>`; continue; }
    if (inList) { html += '</ul>'; inList = false; }
    if (line) html += `<p>${inline(line)}</p>`;
  }
  if (inList) html += '</ul>';
  const div = h('div', { class: 'md' });
  div.innerHTML = html;
  return div;
}

/** Hash routing helpers: #/plan?o=... */
export function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  return { route: path || 'plan', params: Object.fromEntries(new URLSearchParams(query)) };
}
export function setQuery(params) {
  const { route } = parseHash();
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  history.replaceState(null, '', `#/${route}${qs ? `?${qs}` : ''}`);
}

export function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('Geolocation is not supported by this browser.')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { state.location = { lat: p.coords.latitude, lng: p.coords.longitude }; resolve(state.location); },
      (e) => reject(new Error(e.code === 1 ? 'Location permission was denied.' : 'Could not get your location.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  });
}

/** Chart.js colors from CSS variables, so charts follow the theme. */
export function themeColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    text: v('--muted'), ink: v('--text'), grid: v('--hairline'), brand: v('--brand'), red: v('--red'), green: v('--green'), amber: v('--amber'), blue: v('--brand-strong'), faint: v('--faint'),
    surface: v('--surface'), bg: v('--bg'), up: v('--up'), down: v('--down'), edge: v('--edge'), font: v('--font'), mono: v('--mono'),
    heat: [1, 2, 3, 4, 5].map((i) => v(`--heat-${i}`)),
  };
}
/** Chart series colors (warm-first, from design/tokens.json). Updated in place when the theme changes. */
export const SERIES_COLORS = [];
function refreshSeries() {
  const cs = getComputedStyle(document.documentElement);
  const next = Array.from({ length: 8 }, (_, i) => cs.getPropertyValue(`--series-${i + 1}`).trim()).filter(Boolean);
  SERIES_COLORS.splice(0, SERIES_COLORS.length, ...(next.length ? next : ['#E8651A', '#8A4B23', '#C79A1E', '#3F7F78', '#9C4F6B', '#6E7F3A', '#8C7B6D', '#B5651D']));
}
refreshSeries();
/** Current brand color (orange; lighter in dark mode) for maps and charts. */
export const brandHex = () => themeColors().brand || '#F26A1B';

/** Every chart uses this: same fonts, gridlines, tooltip style and series colors in both themes. */
export function makeChart(canvas, config) {
  refreshSeries();
  const c = themeColors();
  const Chart = window.Chart;
  Chart.defaults.color = c.text;
  Chart.defaults.borderColor = c.grid;
  Chart.defaults.font.family = c.font || getComputedStyle(document.body).fontFamily;
  Chart.defaults.font.size = 12;
  const userPlugins = config.options?.plugins || {};
  const tooltip = {
    backgroundColor: c.surface, titleColor: c.ink, bodyColor: c.ink, footerColor: c.text, borderColor: c.edge, borderWidth: 1,
    padding: 10, cornerRadius: 10, boxPadding: 4, usePointStyle: true,
    titleFont: { family: c.font, weight: '600', size: 12 }, bodyFont: { family: c.mono, size: 12 },
    ...(userPlugins.tooltip || {}),
  };
  return new Chart(canvas, {
    ...config,
    options: {
      responsive: true, maintainAspectRatio: false, animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 250 },
      interaction: { mode: 'index', intersect: false },
      ...config.options,
      plugins: { legend: { labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, padding: 14 } }, ...userPlugins, tooltip },
    },
  });
}
/** The caption under every DOE chart: "Source: DOE, week of …". */
export function chartCaption(weekStart, weekEnd, extra = '') {
  return h('p', { class: 'chart-caption' }, `Source: DOE${weekStart ? `, week of ${fmt.week(weekStart, weekEnd)}` : ''}${extra ? `. ${extra}` : ''}`);
}

/** Wait for the deferred vendor scripts. needs: any of 'L' (Leaflet) and 'Chart' (Chart.js). */
export function vendorsReady(needs = ['L', 'Chart']) {
  // Chart.js (about 200 KB) loads only when a page draws a chart, so it never competes with the map.
  if (needs.includes('Chart') && !window.Chart && !document.querySelector('script[data-vendor="chart"]')) {
    document.head.append(h('script', { src: '/vendor/chart/chart.umd.js', dataset: { vendor: 'chart' } }));
  }
  return new Promise((resolve) => {
    const ok = () => needs.every((n) => window[n]);
    if (ok()) return resolve();
    const t = setInterval(() => { if (ok()) { clearInterval(t); resolve(); } }, 30);
  });
}

/** Toggleable dropdown: returns a wrapper with the trigger button; build() fills the menu on open. */
export function dropdown(trigger, build, { align = 'left' } = {}) {
  const wrap = h('div', { class: 'menu-wrap' }, trigger);
  let menu = null;
  const close = () => { menu?.remove(); menu = null; document.removeEventListener('click', outside, true); };
  const outside = (e) => { if (!wrap.contains(e.target)) close(); };
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menu) { close(); return; }
    menu = h('div', { class: `menu ${align === 'right' ? 'right' : ''}`, role: 'menu' });
    build(menu, close);
    wrap.append(menu);
    setTimeout(() => document.addEventListener('click', outside, true));
  });
  return wrap;
}

/** Deep links to navigation apps. Waze navigates from the phone's current location. */
export function navApps(points, { twoWheeler = false } = {}) {
  const o = points[0]; const d = points[points.length - 1];
  const ll = (p) => `${(+p.lat).toFixed(6)},${(+p.lng).toFixed(6)}`;
  const stops = points.length > 2;
  return [
    { key: 'google', name: 'Google Maps', color: '#1a73e8', short: 'G', url: gmapsUrl(points, twoWheeler), note: twoWheeler ? 'Two-wheeler mode, with stops' : stops ? 'Includes your stops' : 'Driving directions' },
    { key: 'waze', name: 'Waze', color: '#33ccff', short: 'W', url: `https://waze.com/ul?ll=${ll(d)}&navigate=yes`, note: 'From your current location to B' },
    { key: 'apple', name: 'Apple Maps', color: '#111827', short: '', url: `https://maps.apple.com/?saddr=${ll(o)}&daddr=${ll(d)}&dirflg=d`, note: stops ? 'A to B (stops not supported)' : 'Driving directions' },
    { key: 'osm', name: 'OpenStreetMap', color: '#7ebc6f', short: 'O', url: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(`${ll(o)};${ll(d)}`)}`, note: 'Open data, works in any browser' },
  ];
}

/** "Open in…" button: remembers the app you pick last. */
export function openInMenu(points, { twoWheeler = false, gpx = null, label = 'Open in…' } = {}) {
  const apps = navApps(points, { twoWheeler });
  const pref = apps.find((a) => a.key === store.get('navApp', 'google')) || apps[0];
  const primary = h('a', { class: 'btn small', href: pref.url, target: '_blank', rel: 'noopener', onClick: () => store.set('navApp', pref.key) }, icon('external'), pref.name);
  const more = dropdown(h('button', { class: 'btn small', type: 'button', 'aria-haspopup': 'menu' }, label), (menu, close) => {
    for (const a of apps) {
      menu.append(h('a', { href: a.url, target: '_blank', rel: 'noopener', onClick: () => { store.set('navApp', a.key); close(); } },
        h('span', { class: 'app-logo', style: { background: a.color } }, a.short), h('span', null, a.name, h('small', null, a.note))));
    }
    menu.append(h('hr'));
    menu.append(h('button', { type: 'button', onClick: async () => {
      const text = points.map((p, i) => `${i === 0 ? 'A' : i === points.length - 1 ? 'B' : i}: ${(+p.lat).toFixed(6)}, ${(+p.lng).toFixed(6)}${p.label ? ` (${p.label})` : ''}`).join('\n');
      try { await navigator.clipboard.writeText(text); toast('Coordinates copied'); } catch { toast('Could not copy', 'error'); }
      close();
    } }, h('span', { class: 'app-logo', style: { background: '#64748b' } }, '⌖'), h('span', null, 'Copy coordinates', h('small', null, 'Paste into any app or chat'))));
    if (gpx) {
      menu.append(h('button', { type: 'button', onClick: () => { gpx(); close(); } },
        h('span', { class: 'app-logo', style: { background: '#0f766e' } }, 'GPX'), h('span', null, 'Download GPX', h('small', null, 'OsmAnd, Organic Maps, Garmin, Strava…'))));
    }
  }, { align: 'left' });
  return h('div', { class: 'row', style: { gap: '6px' } }, primary, more);
}

/** Save a route as a GPX file (track + named waypoints). */
export function downloadGpx(name, points, geometry) {
  const x = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const wpts = points.map((p, i) => `  <wpt lat="${p.lat}" lon="${p.lng}"><name>${x(i === 0 ? `A ${p.label || ''}` : i === points.length - 1 ? `B ${p.label || ''}` : `Stop ${i}`)}</name></wpt>`).join('\n');
  const trk = geometry.map(([lng, lat]) => `      <trkpt lat="${lat}" lon="${lng}"/>`).join('\n');
  const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="TipidLitro" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${x(name)}</name></metadata>\n${wpts}\n  <trk><name>${x(name)}</name><trkseg>\n${trk}\n    </trkseg></trk>\n</gpx>\n`;
  const url = URL.createObjectURL(new Blob([gpx], { type: 'application/gpx+xml' }));
  const a = h('a', { href: url, download: `${name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'route'}.gpx` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function gmapsUrl(points, twoWheeler) {
  const fmtP = (p) => `${p.lat},${p.lng}`;
  const u = new URL('https://www.google.com/maps/dir/');
  u.searchParams.set('api', '1');
  u.searchParams.set('origin', fmtP(points[0]));
  u.searchParams.set('destination', fmtP(points[points.length - 1]));
  if (points.length > 2) u.searchParams.set('waypoints', points.slice(1, -1).map(fmtP).join('|'));
  u.searchParams.set('travelmode', twoWheeler ? 'two-wheeler' : 'driving');
  return u.toString();
}
