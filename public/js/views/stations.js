// Stations: nearby fuel stations (OpenStreetMap) with DOE brand price ranges, community reports,
// and the real cost of driving to each one (fill-up + detour fuel). Layout follows the v2 kit:
// filters (Nearest / Search, fuel and brand dropdowns, radius chips, freshness line), List | Map,
// results meta, flat StationCards, and a map with PricePins, a PriceRangeBar and a "Plan route" pill.
import { PRODUCT_LABELS, api, brandBadge, clear, empty, fmt, getLocation, h, icon, modal, openInMenu, skeleton, state, store, toast } from '../lib.js';
import { brandLogoUrl } from '../media.js';
import { autocomplete, baseMap } from './planner.js';
import { pageHeader, tip } from '../ui.js';

const HELP = {
  intro: 'Find fuel stations near you and see which one is really the cheapest once you count the fuel it takes to get there.',
  steps: [
    "Tap 'Nearest' to use your location, or 'Search' an area. You can also click the map.",
    'Choose your fuel and, if you like, one brand. Prices come from DOE brand ranges for your city, or from recent reports by other users.',
    "The list starts with the nearest station. Sort by 'Best value' (fill-up + detour fuel) or 'Price' to find the cheapest.",
    "Tap 'Go' for directions in Google Maps, Waze or Apple Maps.",
    "Saw the actual price? Tap 'Report' to help others.",
  ],
  terms: ['trueCost', 'brandRange', 'community', 'common'],
};
const RADII = [[1000, '1 km'], [3000, '3 km'], [5000, '5 km'], [10000, '10 km'], [15000, '15 km']];
const STALE_DAYS = 7; // community reports older than this go to the bottom with a label
const PIN = { low: ['#1C7430', '#FFFFFF'], mid: ['#E3B21C', '#111111'], high: ['#C0281C', '#FFFFFF'] };

export async function render(root) {
  const L = window.L;
  const S = { center: state.location || { lat: 14.6199, lng: 121.0509, label: 'Cubao, Quezon City' }, data: null, markers: new Map(), sort: store.get('stationsSort', 'distance'), brand: '', radius: store.get('stationsRadius', 3000), selected: null, here: null };
  const presetKey = store.get('vehicleKey', 'preset:honda-click-125');
  const preset = state.presets.find((p) => `preset:${p.slug}` === presetKey);
  const twoWheel = preset ? ['motorcycle', 'tricycle'].includes(preset.category) : true;

  // ---------------------------------------------------------- filters
  const productSel = h('select', { id: 'st-fuel', 'aria-label': 'Fuel grade' }, ['RON91', 'RON95', 'RON97_100', 'DIESEL', 'DIESEL_PLUS'].map((p) => h('option', { value: p }, { RON91: 'RON 91', RON95: 'RON 95', RON97_100: 'RON 97/100', DIESEL: 'Diesel', DIESEL_PLUS: 'Diesel Plus' }[p])));
  productSel.value = preset && preset.product !== 'ELECTRICITY' ? preset.product : 'RON91';
  const brandSel = h('select', { id: 'st-brand', 'aria-label': 'Brand' }, h('option', { value: '' }, 'All brands'));
  const litersIn = h('input', { type: 'number', min: '1', max: '200', step: '0.5', value: twoWheel ? '4' : '30', inputmode: 'decimal' });
  const kmplIn = h('input', { type: 'number', min: '1', max: '150', step: '0.1', value: preset ? Math.round(((preset.kmpl_city + preset.kmpl_highway) / 2) * 10) / 10 : '45', inputmode: 'decimal' });
  const searchIn = h('input', { type: 'search', placeholder: 'Search an area (e.g. Makati)', autocomplete: 'off', 'aria-label': 'Search an area' });
  const searchRow = h('div', { class: 'ac hidden' }, searchIn);
  const radiusChips = h('div', { class: 'chip-row', role: 'group', 'aria-label': 'Search radius' }, RADII.map(([v, t]) => h('button', {
    type: 'button', class: 'chip', 'aria-pressed': String(v === S.radius), dataset: { r: v },
    onClick: () => { S.radius = v; store.set('stationsRadius', v); syncChips(); load(); },
  }, t)));
  const syncChips = () => [...radiusChips.children].forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.r) === S.radius)));
  const fresh = h('div', { class: 'freshness' });
  const filters = h('div', { class: `st-filters ctl ${store.get('stationsFiltersHidden', false) ? 'collapsed' : ''}` });
  const hideBtn = h('button', { class: 'btn small st-toggle-filters', type: 'button', 'aria-expanded': 'true' });
  const syncHide = () => { const c = filters.classList.contains('collapsed'); clear(hideBtn).append(icon(c ? 'chev' : 'sliders'), c ? 'Show filters' : 'Hide filters'); hideBtn.setAttribute('aria-expanded', String(!c)); };
  hideBtn.addEventListener('click', () => { filters.classList.toggle('collapsed'); store.set('stationsFiltersHidden', filters.classList.contains('collapsed')); syncHide(); });
  const nearestBtn = h('button', { class: 'btn primary', type: 'button', onClick: locate }, icon('locate'), 'Nearest');
  const searchBtn = h('button', { class: 'btn', type: 'button', 'aria-expanded': 'false', onClick: () => { const open = searchRow.classList.toggle('hidden') === false; searchBtn.setAttribute('aria-expanded', String(open)); if (open) searchIn.focus(); } }, icon('search'), 'Search');
  filters.append(
    h('div', { class: 'pair' }, nearestBtn, searchBtn),
    searchRow,
    h('div', { class: 'collapsible-filters' },
      h('div', { class: 'pair' }, h('div', { class: 'field' }, h('label', { class: 'sr-only', for: 'st-fuel' }, 'Fuel grade'), productSel), h('div', { class: 'field' }, h('label', { class: 'sr-only', for: 'st-brand' }, 'Brand'), brandSel)),
      radiusChips,
      h('details', { class: 'more', style: { margin: 0, borderTop: 0, paddingTop: 0 } }, h('summary', { style: { marginBottom: '10px' } }, 'My fill-up: ', h('span', { class: 'muted', style: { fontWeight: 500 } }, 'liters and km/L')),
        h('div', { class: 'two' }, h('div', { class: 'field' }, h('label', null, 'Liters to buy'), litersIn), h('div', { class: 'field' }, h('label', null, 'Your km/L'), kmplIn)))),
    fresh, hideBtn);
  syncHide();

  // ---------------------------------------------------------- list | map
  const list = h('div', { class: 'station-list', 'aria-live': 'polite' });
  const meta = h('div', { class: 'results-meta' });
  const note = h('div', { class: 'st-note' });
  const sortSel = h('select', { 'aria-label': 'Sort stations' }, [['distance', 'Distance'], ['value', 'Best value'], ['price', 'Price']].map(([v, t]) => h('option', { value: v }, `Sorted by: ${t}`)));
  sortSel.value = S.sort;
  sortSel.addEventListener('change', () => { S.sort = sortSel.value; store.set('stationsSort', S.sort); drawList(); });

  const mapEl = h('div', { class: 'map' });
  const countChip = h('span', { class: 'map-chip' }, icon('pin'), '…');
  const rangeBox = h('div');
  const planPill = h('a', { class: 'float-pill orange', href: '#/plan' }, icon('route'), 'Plan route');
  const wrap = h('div', { class: 'stations', dataset: { view: store.get('stationsView', 'list') } });
  const viewToggle = h('div', { class: 'seg block view-toggle', role: 'group', 'aria-label': 'Show stations as' }, [['list', 'List', 'list'], ['map', 'Map', 'map']].map(([k, t, ico]) => h('button', {
    type: 'button', 'aria-pressed': String(wrap.dataset.view === k), class: wrap.dataset.view === k ? 'on' : '',
    onClick: (e) => { wrap.dataset.view = k; store.set('stationsView', k); [...viewToggle.querySelectorAll('button')].forEach((b) => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); }); if (k === 'map') setTimeout(() => map.invalidateSize(), 30); },
  }, icon(ico), t)));

  root.append(...[
    pageHeader({ title: 'Stations near you', subtitle: 'The cheapest station is the one that costs least to reach: fill-up plus the fuel there and back.', help: HELP }),
    wrap].filter(Boolean));
  wrap.append(
    h('section', { class: 'stack', 'aria-label': 'Station filters and list' }, filters, viewToggle, meta, note, list),
    h('section', { class: 'map-wrap', 'aria-label': 'Map of stations' }, mapEl,
      h('div', { class: 'map-overlay tl' }, countChip),
      h('div', { class: 'map-overlay bl' }, planPill, rangeBox)));

  const map = baseMap(mapEl, [S.center.lat, S.center.lng], 14);
  map.on('click', (e) => { S.center = { lat: e.latlng.lat, lng: e.latlng.lng }; load(); });
  autocomplete(searchIn, (p) => { S.center = p; map.setView([p.lat, p.lng], 14); load(); }, () => S.center);
  productSel.addEventListener('change', load);
  brandSel.addEventListener('change', () => { S.brand = brandSel.value; drawList(); });
  [litersIn, kmplIn].forEach((el) => el.addEventListener('input', drawList));

  async function locate() {
    nearestBtn.classList.add('loading');
    try { const loc = await getLocation(); S.center = loc; map.setView([loc.lat, loc.lng], 14); await load(); } catch (e) { toast(e.message, 'error'); } finally { nearestBtn.classList.remove('loading'); }
  }

  function priced(s) {
    const fallback = S.data.areaPrice?.price ?? null;
    const price = s.bestPrice ?? fallback;
    const basis = s.community ? 'community' : s.doeMid != null ? 'doe' : 'area';
    const liters = Number(litersIn.value) || 0; const kmpl = Number(kmplIn.value) || 1;
    const detourKm = s.distanceKm * 2 * 1.3;
    const detourCost = price != null ? (detourKm / kmpl) * price : null;
    const ageDays = s.community ? (Date.now() - new Date(s.community.reportedAt).getTime()) / 86400000 : null;
    return { ...s, price, basis, detourKm, detourCost, total: price != null ? liters * price + detourCost : null, stale: ageDays != null && ageDays > STALE_DAYS, ageDays };
  }

  function sortedRows() {
    const rows = S.data.stations.map(priced).filter((r) => !S.brand || r.brand === S.brand);
    const key = { value: (r) => r.total ?? 1e9, price: (r) => r.price ?? 1e9, distance: (r) => r.distanceKm }[S.sort];
    // Nearest-first is strictly by distance. For value and price sorts, fresh prices come first and
    // older community reports go to the bottom with a label.
    if (S.sort === 'distance') return [...rows].sort((a, b) => key(a) - key(b));
    return [...rows].sort((a, b) => (a.stale - b.stale) || key(a) - key(b));
  }

  function drawMeta(rows) {
    const notes = [S.data.stationSource === 'stored', !S.data.brandBasis].filter(Boolean).length;
    clear(meta).append(
      h('span', null, h('span', { class: 'count' }, `${rows.length} station${rows.length === 1 ? '' : 's'}`), notes ? h('span', { class: 'warn-count' }, icon('alert'), `${notes} note${notes > 1 ? 's' : ''}`) : null),
      sortSel);
    const a = S.data.areaPrice;
    clear(note).append(h('p', { class: 'faint', style: { fontSize: 'var(--fs-xs)', margin: 0 } },
      `${S.data.place?.label || 'Selected area'} · ${S.data.region}${a ? ` · ${PRODUCT_LABELS[S.data.product]} area price ${fmt.peso(a.price)} (${a.basis})` : ''}. `,
      S.data.brandBasis ? `Station prices use ${S.data.brandBasis}.` : 'DOE publishes brand ranges for NCR cities only; elsewhere the area price is shown.',
      S.data.stationSource === 'stored' ? ' Live OpenStreetMap data is slow right now, so these are stations saved earlier.' : ''));
  }

  function drawList() {
    if (!S.data) return;
    const rows = sortedRows();
    const nearest = [...rows].sort((a, b) => a.distanceKm - b.distanceKm)[0];
    const best = [...rows].filter((r) => r.total != null && !r.stale).sort((a, b) => a.total - b.total)[0];
    const prices = rows.map((r) => r.price).filter((x) => x != null).sort((a, b) => a - b);
    const cheapCut = prices.length > 2 ? prices[Math.floor((prices.length - 1) / 3)] : null;
    drawMeta(rows);
    clear(list);
    if (!rows.length) {
      list.append(h('div', { class: 'card' }, empty('empty-stations', S.brand ? `No ${S.brand} stations here` : 'No stations found here', S.brand ? 'Try All brands, or a bigger radius.' : 'No fuel stations are mapped within this radius. Try a bigger radius or another area.',
        S.radius < 15000 ? h('button', { class: 'btn primary', type: 'button', onClick: () => { S.radius = S.radius < 5000 ? 5000 : 15000; syncChips(); load(); } }, 'Search a bigger area') : null)));
      drawMarkers(rows, null);
      return;
    }
    const liters = Number(litersIn.value) || 0;
    rows.forEach((s, i) => {
      const save = nearest?.total != null && s.total != null ? nearest.total - s.total : null;
      const basisChip = s.basis === 'community' ? h('span', { class: `badge ${s.stale ? 'amber' : 'green'}` }, s.stale ? `Older report · ${Math.round(s.ageDays)} days` : `Reported ${fmt.ago(s.community.reportedAt)}`)
        : s.basis === 'doe' ? h('span', { class: 'badge gray' }, 'DOE brand range') : h('span', { class: 'badge gray' }, 'Area price');
      const card = h('article', { class: `station ${S.selected === s.osmId ? 'on' : ''} ${s.stale ? 'stale' : ''}`, dataset: { id: s.osmId }, style: { '--i': Math.min(i, 8) }, onClick: () => select(s.osmId, true) },
        h('div', { class: 'top' },
          brandBadge(s.brand),
          h('div', { style: { minWidth: 0 } },
            h('div', { class: 'nm' }, s.name),
            s.address ? h('div', { class: 'addr' }, s.address) : h('div', { class: 'addr' }, s.brand),
            h('div', { class: 'loc' }, icon('nav'), `${fmt.num(s.distanceKm, 1)} km away`)),
          h('div', { class: `pr ${cheapCut != null && s.price != null && s.price <= cheapCut ? 'cheap' : ''}` },
            h('span', { class: 'price-num' }, s.price != null ? fmt.num(s.price, 2) : '—'), h('span', { class: 'unit' }, '₱/L'))),
        h('div', { class: 'meta-chips' }, basisChip,
          s === best ? h('span', { class: 'badge brand' }, icon('star'), 'Best value') : null,
          save != null && Math.abs(save) >= 1 && s !== nearest && s !== best ? h('span', { class: `badge ${save > 0 ? 'green' : 'red'}` }, save > 0 ? `▼ ${fmt.peso(save)} cheaper than nearest` : `▲ ${fmt.peso(-save)} more than nearest`) : null,
          s.openingHours ? h('span', { class: 'badge gray' }, icon('clock'), s.openingHours) : null),
        // True cost on one line: fill-up + detour = total
        s.total != null ? h('div', { class: 'true-cost' }, `${fmt.peso(liters * s.price)} fill-up + ${fmt.peso(s.detourCost)} detour = `, h('b', null, fmt.peso(s.total)), tip(`${liters} L at this price, plus ${fmt.num(s.detourKm, 1)} km there and back at your km/L.`)) : null,
        s.doeRange && s.basis !== 'doe' ? h('div', { class: 'faint', style: { fontSize: 'var(--fs-xs)', marginTop: '4px' } }, `DOE ${s.brand} range: ${fmt.peso(s.doeRange.min)}–${fmt.peso(s.doeRange.max)}`) : null,
        h('div', { class: 'acts', onClick: (e) => e.stopPropagation() },
          h('button', { class: 'btn small', type: 'button', onClick: () => showOnMap(s.osmId) }, icon('map'), 'Map'),
          openInMenu([{ ...S.center, label: 'You' }, { lat: s.lat, lng: s.lng, label: s.name }], { twoWheeler: twoWheel, label: 'Go' }),
          h('button', { class: 'btn small', type: 'button', onClick: () => report(s) }, icon('plus'), 'Report')));
      list.append(card);
    });
    drawMarkers(rows, best);
  }

  function drawMarkers(rows, best) {
    S.markers.forEach((m) => m.remove()); S.markers.clear();
    S.here?.remove();
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
    S.here = L.circleMarker([S.center.lat, S.center.lng], { radius: 8, color: '#FFFFFF', weight: 3, fillColor: ink, fillOpacity: 1 }).addTo(map).bindTooltip('Search center');
    const prices = rows.map((r) => r.price).filter((x) => x != null);
    const lo = Math.min(...prices); const hi = Math.max(...prices);
    const band = (p) => { if (p == null || hi - lo < 0.01) return 'low'; const t = (p - lo) / (hi - lo); return t < 0.34 ? 'low' : t < 0.67 ? 'mid' : 'high'; };
    clear(countChip).append(icon('pin'), `${rows.length} station${rows.length === 1 ? '' : 's'}`);
    rows.forEach((s, i) => {
      const [bg, fg] = PIN[band(s.price)];
      const b = brandBadge(s.brand, { size: 'sm' });
      const label = s.price != null ? fmt.num(s.price, 2) : s.brand.slice(0, 8);
      const logo = brandLogoUrl(s.brand);
      const bb = logo ? `<span class="bb logo"><img src="${logo.replace(/["<>]/g, '')}" alt=""></span>` : `<span class="bb" style="background:${b.style.background};color:${b.style.color}">${String(b.textContent || '').replace(/[<>&"]/g, '')}</span>`;
      const html = `<span class="pin-drop" style="--i:${Math.min(i, 20)}"><span class="price-pin ${s === best ? 'best' : ''} ${S.selected === s.osmId ? 'on' : ''}" data-id="${String(s.osmId).replace(/[^\w-]/g, '')}" style="--pc:${bg};--pi:${fg}"><span class="pp">${bb}${label.replace(/[<>&"]/g, '')}</span></span></span>`;
      const m = L.marker([s.lat, s.lng], { title: `${s.name}, ${s.brand}${s.price != null ? `, ${fmt.peso(s.price)} per liter` : ''}`, icon: L.divIcon({ className: '', html, iconSize: [0, 0] }) }).addTo(map);
      m.bindPopup(() => h('div', null, h('b', null, s.name), h('br'), `${s.brand} · ${fmt.num(s.distanceKm, 2)} km`, s.openingHours ? [h('br'), s.openingHours] : null));
      m.on('click', () => select(s.osmId, false));
      S.markers.set(s.osmId, m);
    });
    // PriceRangeBar: cheapest → priciest in view, one tick per station
    clear(rangeBox);
    if (prices.length > 1 && hi - lo >= 0.01) {
      rangeBox.append(h('div', { class: 'range-bar' },
        h('div', { class: 'lbls' }, h('b', { class: 'lo' }, fmt.peso(lo)), h('span', null, 'price range'), h('b', { class: 'hi' }, fmt.peso(hi))),
        h('div', { class: 'track' }, h('div', { class: 'fill' }), prices.map((p) => h('span', { class: 'tick', style: { left: `${((p - lo) / (hi - lo)) * 100}%` } })))));
    }
    const target = best || rows[0];
    planPill.href = target ? `#/plan?${new URLSearchParams({ o: `${S.center.lat.toFixed(5)},${S.center.lng.toFixed(5)}${S.center.label ? `,${S.center.label}` : ''}`, d: `${target.lat.toFixed(5)},${target.lng.toFixed(5)},${target.name}` })}` : '#/plan';
    planPill.setAttribute('aria-label', target ? `Plan a route to ${target.name}` : 'Plan a route');
  }

  function showOnMap(id) {
    if (matchMedia('(max-width: 900px)').matches) viewToggle.querySelectorAll('button')[1].click();
    setTimeout(() => select(id, true), 60);
  }

  function select(id, fly) {
    S.selected = id;
    const m = S.markers.get(id);
    if (m && fly) { map.setView(m.getLatLng(), Math.max(map.getZoom(), 15)); m.openPopup(); }
    document.querySelectorAll('.price-pin').forEach((el) => el.classList.toggle('on', el.dataset.id === String(id).replace(/[^\w-]/g, '')));
    for (const c of list.children) {
      c.classList.toggle('on', c.dataset.id === id);
      if (!fly && c.dataset.id === id) c.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  async function report(s) {
    if (!state.user) { await window.tlAuth(); return; }
    const prod = h('select', null, ['RON91', 'RON95', 'RON97_100', 'DIESEL', 'DIESEL_PLUS'].map((p) => h('option', { value: p }, PRODUCT_LABELS[p])));
    prod.value = productSel.value;
    const price = h('input', { type: 'number', min: '30', max: '250', step: '0.01', placeholder: 'e.g. 88.90', inputmode: 'decimal' });
    const noteIn = h('input', { type: 'text', maxlength: '200', placeholder: 'Optional (e.g. "promo for riders")' });
    const ok = await modal(`Report a price at ${s.name}`, h('div', null,
      h('div', { class: 'two' }, h('div', { class: 'field' }, h('label', null, 'Fuel'), prod), h('div', { class: 'field' }, h('label', null, '₱ per liter'), price)),
      h('div', { class: 'field' }, h('label', null, 'Note'), noteIn),
      h('p', { class: 'muted', style: { fontSize: 'var(--fs-sm)' } }, 'Reports are shown to everyone for 14 days next to the DOE range.')),
    [{ label: 'Cancel', value: false }, { label: 'Submit', primary: true, onClick: async () => {
      try { await api(`/stations/${s.osmId}/report`, { method: 'POST', body: { product: prod.value, price: Number(price.value), note: noteIn.value } }); return true; } catch (e) { toast(e.message, 'error'); return false; }
    } }]);
    if (ok) { toast('Thanks! Price reported.', 'info', 3200, { mascot: 'happy' }); load(); }
  }

  function drawFresh() {
    const st = state.status?.doe;
    clear(fresh).append(icon('shield'), 'DOE official data', st?.checkedAt ? ` · Checked ${fmt.ago(st.checkedAt)}` : '');
  }

  async function load() {
    drawFresh();
    clear(meta).append(skeleton('120px', 14));
    clear(note);
    clear(list).append(...[0, 1, 2].map(() => h('div', { class: 'station', 'aria-hidden': 'true' }, h('div', { class: 'top' }, skeleton('42px', 42), h('div', { class: 'stack', style: { gap: '8px' } }, skeleton('70%', 16), skeleton('50%', 10)), skeleton('64px', 26)), h('div', { style: { height: '12px' } }), skeleton('100%', 36))));
    try {
      S.data = await api(`/stations?lat=${S.center.lat}&lng=${S.center.lng}&radius=${S.radius}&product=${productSel.value}`);
      const brands = [...new Set(S.data.stations.map((x) => x.brand))].sort();
      if (S.brand && !brands.includes(S.brand)) S.brand = '';
      clear(brandSel).append(h('option', { value: '' }, 'All brands'), brands.map((b) => h('option', { value: b }, b)));
      brandSel.value = S.brand;
      drawFresh();
      drawList();
    } catch (e) {
      clear(meta);
      clear(list).append(h('div', { class: 'card' }, empty(navigator.onLine ? 'error' : 'offline', 'Stations didn\'t load', `${e.message} Try again, or pick another area.`, h('button', { class: 'btn primary', type: 'button', onClick: load }, icon('refresh'), 'Try again'))));
    }
  }

  await load();
  return () => map.remove();
}
