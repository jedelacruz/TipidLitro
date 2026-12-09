// Fuel-related news from several free sources: Google News RSS, Philippine outlet RSS feeds,
// GDELT, and (optional, with keys) GNews and NewsData.io. Headlines are tagged by topic and by
// the direction of price pressure they imply.
import { XMLParser } from 'fast-xml-parser';
import { config } from '../config.js';
import { db } from '../db/index.js';
import { request } from '../lib/http.js';
import { nowSql, sha1 } from '../lib/util.js';

const GOOGLE_QUERIES = [
  'fuel price Philippines',
  'oil price rollback OR hike Philippines',
  'DOE pump price',
  'Brent crude oil price',
  'peso dollar exchange rate',
  'fuel excise tax OR fuel subsidy Philippines',
];
const OUTLET_FEEDS = [
  ['Inquirer', 'https://business.inquirer.net/feed'],
  ['Philstar', 'https://www.philstar.com/rss/business'],
  ['GMA News', 'https://data.gmanetwork.com/gno/rss/money/feed.xml'],
  ['Rappler', 'https://www.rappler.com/business/feed/'],
  ['Manila Bulletin', 'https://mb.com.ph/rss/business'],
  ['BusinessWorld', 'https://bworldonline.com/feed/'],
  ['BusinessWorld', 'https://bworldonline.com/economy/feed/'],
];
const RELEVANT = /\b(fuel|oil|gasoline|gas prices?|diesel|kerosene|lpg|petrol|petroleum|crude|brent|wti|opec|pump|rollback|excise|peso|forex|exchange rate|pantawid|tanker|refiner\w*)\b/i;

export const NEWS_CATEGORIES = {
  price_adjustment: { label: 'Pump prices', re: /\b(rollback|price hikes?|price increase|price cut|pump prices?|oil price adjustment|fuel prices?|big-time|taas-presyo|bawas-presyo|dagdag-presyo)\b/i },
  supply: { label: 'Supply', re: /\b(opec\+?|supply|output|production|inventor(y|ies)|stockpile|refiner(y|ies)|shipping|tankers?|imports?)\b/i },
  conflict: { label: 'Conflict', re: /\b(war|attacks?|strikes?|missiles?|iran|israel|russia|ukraine|red sea|hormuz|houthis?|sanctions?|tensions?|conflict|middle east|gaza)\b/i },
  policy: { label: 'Policy & taxes', re: /\b(excise|tax(es)?|vat|subsid(y|ies)|pantawid|congress|senate|bill|executive order|price freeze|ltfrb|fare|doe|department of energy)\b/i },
  peso: { label: 'Peso', re: /\b(peso|forex|dollar|exchange rate|bsp|bangko sentral)\b/i },
  market: { label: 'Oil market', re: /\b(brent|wti|crude|futures|barrel|oil prices?)\b/i },
};

export function classify(title) {
  const cats = Object.entries(NEWS_CATEGORIES).filter(([, c]) => c.re.test(title)).map(([k]) => k);
  const t = title.toLowerCase();
  let up = /\b(hikes?|increases?|surges?|rises?|rising|jumps?|spikes?|soars?|higher|up by|climbs?|taas|dagdag|rall(y|ies)|skyrocket\w*)\b/.test(t);
  let down = /\b(rollbacks?|cuts?|decreases?|drops?|falls?|slumps?|plunges?|lower|down by|eases?|bawas|tumbles?|dips?|slides?)\b/.test(t);
  // Context flips: weaker peso or lower OPEC output push pump prices up, and vice versa.
  if (/peso\b.*\b(weak\w*|slump\w*|falls?|drops?|slides?|plunges?|record low)/.test(t)) { up = true; down = false; }
  if (/peso\b.*\b(strength\w*|gains?|rall\w*|rebounds?)/.test(t)) { down = true; up = false; }
  if (/\b(cuts?|slash\w*|reduc\w*)\b.*\b(output|production|supply)\b/.test(t)) { up = true; down = false; }
  if (/\b(boost\w*|rais\w*|increas\w*)\b.*\b(output|production|supply)\b/.test(t)) { down = true; up = false; }
  const direction = up && down ? 'mixed' : up ? 'up' : down ? 'down' : 'neutral';
  return { categories: cats, direction };
}

const xml = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text' });
const text = (v) => (v == null ? '' : typeof v === 'object' ? (v['#text'] ?? '') : String(v));
/** A usable image URL (plain http/https, reasonable length) or null. */
const imageUrl = (u) => {
  const s = String(u || '').trim().replace(/&amp;/g, '&');
  return /^https?:\/\/[^\s"'<>]+$/i.test(s) && s.length < 1000 ? s : null;
};
/** The picture an RSS/Atom item carries: media:content, media:thumbnail, an image enclosure, or the first <img> in its HTML. */
function rssImage(it) {
  const first = (v) => (Array.isArray(v) ? v[0] : v);
  const media = first(it['media:content']) || first(it['media:group']?.['media:content']);
  if (media?.['@_url'] && (!media['@_medium'] || media['@_medium'] === 'image') && !/\.(mp4|mp3|webm)(\?|$)/i.test(media['@_url'])) return imageUrl(media['@_url']);
  const thumb = first(it['media:thumbnail']);
  if (thumb?.['@_url']) return imageUrl(thumb['@_url']);
  const enc = first(it.enclosure);
  if (enc?.['@_url'] && (/^image\//.test(enc['@_type'] || '') || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(enc['@_url']))) return imageUrl(enc['@_url']);
  const html = text(it['content:encoded']) + text(it.description);
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? imageUrl(m[1]) : null;
}
// Feeds often send characters as HTML codes (&#8230; for …, &rsquo; for ’). Turn them back into the characters.
const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', bull: '•', middot: '·',
  deg: '°', copy: '©', reg: '®', trade: '™', euro: '€', pound: '£', yen: '¥', cent: '¢',
  ntilde: 'ñ', Ntilde: 'Ñ', eacute: 'é', Eacute: 'É', aacute: 'á', iacute: 'í', oacute: 'ó', uacute: 'ú',
};
const codePoint = (n) => (Number.isInteger(n) && n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : null);
const decodeOnce = (s) => s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (m, code) => {
  if (code[0] === '#') return codePoint(code[1] === 'x' || code[1] === 'X' ? Number.parseInt(code.slice(2), 16) : Number(code.slice(1))) ?? m;
  return NAMED_ENTITIES[code] ?? m;
});
/** Decode HTML character codes, including double-encoded ones such as "&amp;#8230;". Exported for tests. */
export function decodeEntities(s) {
  let out = String(s ?? '');
  for (let i = 0; i < 2 && out.includes('&'); i++) out = decodeOnce(out);
  return out;
}
/** Plain text from feed HTML: tags removed, character codes decoded, spaces collapsed. */
export const stripHtml = (s) => decodeEntities(text(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

function parseRss(body, provider, defaultSource) {
  const doc = xml.parse(body);
  const items = doc?.rss?.channel?.item || doc?.feed?.entry || [];
  return (Array.isArray(items) ? items : [items]).map((it) => {
    let title = stripHtml(it.title);
    const source = stripHtml(it.source) || defaultSource;
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3));
    const link = text(it.link?.['@_href'] ?? it.link);
    const pub = new Date(text(it.pubDate || it.published || it.updated));
    return { title, url: link, source, summary: stripHtml(it.description || it.summary).slice(0, 400), publishedAt: Number.isNaN(+pub) ? new Date() : pub, provider, image: rssImage(it) };
  }).filter((a) => a.title && a.url);
}

/** Throw when every feed of a source failed, so the job reports that source by name (not just GDELT). */
function allFailed(failures, total) {
  if (total && failures.length === total) throw new Error(`all ${total} feeds failed (${failures[failures.length - 1]})`);
}

async function fromGoogleNews() {
  const out = []; const failures = [];
  for (const q of GOOGLE_QUERIES) {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(`${q} when:7d`)}&hl=en-PH&gl=PH&ceid=PH:en`;
    try { out.push(...parseRss(await request('google-news', url, { as: 'text', timeout: 15000 }), 'google-news', null).slice(0, 25)); } catch (err) { failures.push(err.message); }
  }
  allFailed(failures, GOOGLE_QUERIES.length);
  return out;
}

async function fromOutlets() {
  const out = []; const failures = [];
  await Promise.all(OUTLET_FEEDS.map(async ([name, url]) => {
    try {
      const items = parseRss(await request('rss', url, { as: 'text', timeout: 15000, retries: 0 }), 'rss', name);
      out.push(...items.filter((a) => RELEVANT.test(a.title)));
    } catch (err) { failures.push(`${name}: ${err.message}`); }
  }));
  allFailed(failures, OUTLET_FEEDS.length);
  return out;
}

async function fromGdelt() {
  const q = '(fuel OR diesel OR gasoline OR "oil price" OR "pump price") sourcecountry:RP';
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(q)}&mode=artlist&format=json&maxrecords=50&timespan=7d&sort=datedesc`;
  const d = await request('gdelt', url, { timeout: 25000, retries: 1 });
  return (d.articles || []).filter((a) => !a.language || a.language === 'English').map((a) => {
    const s = a.seendate || '';
    const iso = s.length >= 15 ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}T${s.slice(9, 11)}:${s.slice(11, 13)}:${s.slice(13, 15)}Z` : null;
    return { title: a.title, url: a.url, source: a.domain, summary: '', publishedAt: iso ? new Date(iso) : new Date(), provider: 'gdelt', image: imageUrl(a.socialimage) };
  });
}

async function fromGNews() {
  if (!config.keys.gnews) return [];
  const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent('fuel OR oil OR diesel OR gasoline')}&country=ph&lang=en&max=25&apikey=${config.keys.gnews}`;
  const d = await request('gnews', url, { timeout: 15000 });
  return (d.articles || []).map((a) => ({ title: a.title, url: a.url, source: a.source?.name, summary: a.description || '', publishedAt: new Date(a.publishedAt), provider: 'gnews', image: imageUrl(a.image) }));
}

async function fromNewsData() {
  if (!config.keys.newsdata) return [];
  const url = `https://newsdata.io/api/1/latest?apikey=${config.keys.newsdata}&q=${encodeURIComponent('fuel OR oil OR diesel OR gasoline')}&country=ph&language=en`;
  const d = await request('newsdata', url, { timeout: 15000 });
  return (d.results || []).map((a) => ({ title: a.title, url: a.link, source: a.source_name || a.source_id, summary: a.description || '', publishedAt: new Date(`${a.pubDate}Z`), provider: 'newsdata', image: imageUrl(a.image_url) }));
}

const titleKey = (t) => sha1(t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 120));

/** Job: pull every source, dedupe by URL and by normalized title, classify, store. */
export async function syncNews() {
  // Direct publisher sources first: when the same headline also comes through Google News, the direct
  // link (which leads to the article and its picture) is the one that gets stored.
  const results = await Promise.allSettled([fromOutlets(), fromGdelt(), fromGNews(), fromNewsData(), fromGoogleNews()]);
  const names = ['rss', 'gdelt', 'gnews', 'newsdata', 'google-news'];
  const errors = results.map((r, i) => (r.status === 'rejected' ? `${names[i]}: ${r.reason.message}` : null)).filter(Boolean);
  const all = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  let inserted = 0;
  const seenTitles = new Set();
  for (const raw of all) {
    // Every source gets the same cleaning (GDELT, GNews and NewsData skip parseRss).
    const a = { ...raw, title: stripHtml(raw.title), source: stripHtml(raw.source) || null, summary: stripHtml(raw.summary) };
    // Only plain web links: a feed must never be able to inject javascript: or data: URLs.
    if (!a.title || !/^https?:\/\/[^\s"'<>]+$/i.test(a.url || '')) continue;
    const th = titleKey(a.title);
    if (seenTitles.has(th)) continue;
    seenTitles.add(th);
    const dup = await db.get('SELECT id FROM news_articles WHERE title_hash = ?', [th]);
    if (dup) continue;
    const { categories, direction } = classify(a.title);
    if (!categories.length && !RELEVANT.test(a.title)) continue;
    const pub = a.publishedAt > new Date() ? new Date() : a.publishedAt;
    const r = await db.insertIgnore('news_articles', {
      url_hash: sha1(a.url), title_hash: th, url: a.url, title: a.title.slice(0, 390), source: a.source?.slice(0, 150) || null,
      summary: a.summary || null, categories: categories.join(','), direction, provider: a.provider, published_at: nowSql(pub), fetched_at: nowSql(), image_url: a.image || null,
    });
    inserted += r.changes;
  }
  if (!all.length && errors.length) throw new Error(errors.join('; '));
  const images = await fillNewsImages().catch(() => 0);
  return { fetched: all.length, inserted, images, errors };
}

/**
 * Thumbnails for articles whose feed had no picture: read the article page's og:image / twitter:image
 * (a few per run, newest first). Stores '' when there is none so the page isn't fetched again.
 */
export async function fillNewsImages(limit = 24) {
  const rows = await db.all("SELECT id, url FROM news_articles WHERE image_url IS NULL AND published_at >= ? ORDER BY published_at DESC LIMIT ?", [nowSql(new Date(Date.now() - 14 * 86400000)), limit]);
  let found = 0;
  const one = async (r) => {
    let img = '';
    try {
      const html = (await request('news-images', r.url, { as: 'text', timeout: 9000, retries: 0, headers: { Accept: 'text/html' } })).slice(0, 400000);
      const meta = (name) => {
        const re = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]*>`, 'i');
        const tag = html.match(re)?.[0];
        return tag?.match(/content=["']([^"']+)["']/i)?.[1] || null;
      };
      const raw = meta('og:image') || meta('og:image:url') || meta('twitter:image') || meta('twitter:image:src');
      const abs = raw ? new URL(raw.replace(/&amp;/g, '&'), r.url).href : null;
      // Google News pages only carry Google's own logo; skip those.
      img = abs && !/(googleusercontent|gstatic|google\.com)\//i.test(abs) ? imageUrl(abs) || '' : '';
    } catch { img = ''; }
    if (img) found++;
    await db.run('UPDATE news_articles SET image_url = ? WHERE id = ?', [img, r.id]);
  };
  for (let i = 0; i < rows.length; i += 4) await Promise.all(rows.slice(i, i + 4).map(one));
  return found;
}

export async function latestNews({ category, limit = 40, days = 14 } = {}) {
  const since = nowSql(new Date(Date.now() - days * 86400000));
  const params = [since];
  let sql = 'SELECT id, url, title, source, summary, categories, direction, provider, published_at, image_url FROM news_articles WHERE published_at >= ?';
  if (category && NEWS_CATEGORIES[category]) { sql += ' AND categories LIKE ?'; params.push(`%${category}%`); }
  sql += ' ORDER BY published_at DESC LIMIT ?';
  params.push(Math.min(+limit || 40, 200));
  const rows = await db.all(sql, params);
  // Decoding on read also fixes headlines saved before codes were decoded on import.
  return rows.filter((r) => /^https?:\/\//i.test(r.url)).map((r) => ({
    ...r, title: decodeEntities(r.title), source: r.source == null ? r.source : decodeEntities(r.source),
    summary: r.summary == null ? r.summary : decodeEntities(r.summary), categories: r.categories ? r.categories.split(',').filter(Boolean) : [],
  }));
}

/** Net up/down pressure from recent headlines, for the Price Watch gauge. */
export async function newsPressure(days = 7) {
  const rows = await latestNews({ days, limit: 200 });
  const relevant = rows.filter((r) => r.categories.some((c) => ['price_adjustment', 'market', 'supply', 'conflict', 'peso'].includes(c)));
  const up = relevant.filter((r) => r.direction === 'up').length;
  const down = relevant.filter((r) => r.direction === 'down').length;
  const total = up + down;
  return { up, down, mixed: relevant.filter((r) => r.direction === 'mixed').length, total: relevant.length, score: total ? (up - down) / total : 0 };
}
