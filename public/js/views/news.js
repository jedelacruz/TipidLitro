// Fuel news: headlines from Google News RSS, PH outlets, GDELT (and optional APIs), tagged by topic.
import { alertBox, api, clear, empty, fmt, h, icon, loading } from '../lib.js';
import { mediaImg } from '../media.js';
import { pageHeader } from '../ui.js';

const HELP = {
  intro: 'Fuel-related headlines from several Philippine and global sources, collected every hour, so you can see why prices are moving.',
  steps: ['Tap a topic (pump prices, supply, conflict, policy, peso, oil market) to filter.', 'The ▲ / ▼ mark shows whether a headline points to higher or lower pump prices.', 'Tap a headline to read the full article on the publisher\'s site.'],
  terms: ['pressure', 'rollback', 'brent'],
};

const DIR = { up: ['▲', 'upward pressure'], down: ['▼', 'downward pressure'], mixed: ['◆', 'mixed'], neutral: ['•', 'neutral'] };

export async function render(root) {
  let category = '';
  const chips = h('div', { class: 'chips' });
  const list = h('div', { class: 'news-list' });
  const summary = h('div');
  const freshness = h('div', { style: { margin: '0 0 10px' } });
  root.append(
    pageHeader({ title: 'Fuel news', subtitle: 'Why are prices moving? Oil supply, conflict, taxes and the peso, refreshed every hour.', help: HELP }),
    summary, freshness, h('div', { style: { margin: '4px 0 8px' } }, chips), list);

  // When the headlines were last refreshed, and a warning when the newest refresh failed.
  function drawFreshness(u) {
    clear(freshness);
    if (!u) return;
    const when = u.at ? `Headlines last updated ${fmt.ago(u.at)}.` : 'Headlines haven’t been updated yet.';
    if (u.lastFailed) freshness.append(alertBox('warn', `${when} The latest refresh${u.failedAt ? ` (${fmt.ago(u.failedAt)})` : ''} couldn’t reach the news sources, so these may be out of date. TipidLitro tries again automatically.`));
    else freshness.append(h('p', { class: 'faint', style: { fontSize: 'var(--fs-xs)', margin: 0 } }, icon('refresh'), ' ', when, ' Refreshed every hour.'));
  }

  // The article's own picture (from its feed or its page). If it fails to load, the lead story falls back
  // to your news image and the others just drop the picture.
  function thumb(src, lead) {
    const box = h('div', { class: 'media thumb', style: { aspectRatio: '16 / 9' } });
    const img = h('img', { src, alt: '', loading: lead ? 'eager' : 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
    img.addEventListener('error', () => { if (lead) box.replaceWith(mediaImg('newsFallbackImage', { className: 'thumb' })); else box.remove(); });
    box.append(img);
    return box;
  }

  async function load() {
    clear(list).append(loading());
    try {
      const d = await api(`/news?limit=80${category ? `&category=${category}` : ''}`);
      if (!chips.children.length) {
        const all = [['', 'All'], ...Object.entries(d.categories)];
        chips.append(...all.map(([k, label]) => h('button', { class: `chip ${k === category ? 'on' : ''}`, type: 'button', onClick: (e) => { category = k; [...chips.children].forEach((c) => c.classList.toggle('on', c === e.currentTarget)); load(); } }, label)));
        const p = d.pressure;
        const tot = p.up + p.down;
        clear(summary).append(h('div', { class: 'card', style: { marginBottom: '14px' } },
          h('div', { class: 'row between' }, h('h3', { style: { margin: 0 } }, icon('trend'), 'Headline pressure, last 7 days'), h('span', { class: 'muted', style: { fontSize: 'var(--fs-sm)' } }, `${p.up} point up · ${p.down} point down · ${p.mixed} mixed`)),
          h('div', { class: 'gauge', style: { marginTop: '10px' } }, h('div', { class: 'g-up', style: { width: `${tot ? (p.up / tot) * 100 : 50}%` } }), h('div', { class: 'g-down', style: { flex: 1 } })),
          h('p', { class: 'muted', style: { fontSize: 'var(--fs-xs)', margin: '6px 0 0' } }, tot ? (p.score > 0.2 ? 'More headlines point to higher prices.' : p.score < -0.2 ? 'More headlines point to lower prices.' : 'Headlines are balanced.') : 'Not enough tagged headlines yet.')));
      }
      drawFreshness(d.updated);
      clear(list);
      if (!d.items.length) { list.append(empty('empty-news', 'No headlines yet', category ? 'Nothing in this topic yet. Try All.' : 'The news job runs every hour. Check back soon.', null, { mascot: 'idle' })); return; }
      d.items.forEach((n, idx) => {
        const [sym, label] = DIR[n.direction] || DIR.neutral;
        list.append(h('article', { class: 'card news-item' },
          n.image_url ? thumb(n.image_url, idx === 0) : idx === 0 ? mediaImg('newsFallbackImage', { className: 'thumb' }) : null,
          h('a', { class: 'title', href: /^https?:\/\//i.test(n.url) ? n.url : undefined, target: '_blank', rel: 'noopener noreferrer' }, n.title),
          n.summary && n.summary !== n.title ? h('p', { class: 'muted', style: { fontSize: 'var(--fs-sm)', margin: 0 } }, n.summary.slice(0, 180)) : null,
          h('div', { class: 'meta' }, h('span', null, n.source || n.provider), h('span', null, '·'), h('span', null, fmt.ago(n.published_at)),
            h('span', { class: `dir ${n.direction}`, title: label }, sym, ' ', label)),
          n.categories.length ? h('div', { class: 'chips' }, n.categories.map((c) => h('span', { class: 'badge gray' }, d.categories[c] || c))) : null));
      });
    } catch (e) { clear(list).append(empty(navigator.onLine ? 'error' : 'offline', 'Headlines didn\'t load', `${e.message} Try again in a moment.`, h('button', { class: 'btn primary', type: 'button', onClick: load }, icon('refresh'), 'Try again'))); }
  }
  await load();
}
