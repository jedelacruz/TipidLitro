// TipidLitro server: REST API + static web app + scheduled sync jobs.
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { config, ROOT } from './config.js';
import { closeDb, initDb } from './db/index.js';
import { sessionMiddleware } from './lib/auth.js';
import { HttpError } from './lib/util.js';
import { api } from './routes/api.js';
import { startScheduler } from './services/jobs.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy === 'true' ? true : /^\d+$/.test(config.trustProxy) ? Number(config.trustProxy) : config.trustProxy);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    // https: images: news thumbnails come from each publisher's site; map tiles from OSM and Esri.
    "img-src 'self' data: https:",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
    "font-src 'self' data:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '));
  next();
});

app.use('/api', express.json({ limit: '300kb' }), sessionMiddleware, api);
app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found')));

const publicDir = path.join(ROOT, 'public');

// Gzip for static text files (JS, CSS, SVG, JSON, HTML), using Node's built-in zlib (no extra dependency).
// Compressed copies are cached in memory per file version (path + size + mtime).
const GZIP_TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.html': 'text/html; charset=utf-8' };
const gzCache = new Map();
function gzipStatic(dir, cacheControl = 'no-cache') {
  return async (req, res, next) => {
    if (req.method !== 'GET' || !/\bgzip\b/.test(req.headers['accept-encoding'] || '')) return next();
    let rel;
    try { rel = decodeURIComponent(req.path); } catch { return next(); }
    const type = GZIP_TYPES[path.extname(rel).toLowerCase()];
    if (!type) return next();
    const file = path.join(dir, rel);
    if (!file.startsWith(dir + path.sep)) return next();
    let st;
    try { st = await fs.stat(file); } catch { return next(); }
    if (!st.isFile()) return next();
    const key = `${file}:${st.size}:${st.mtimeMs}`;
    let gz = gzCache.get(key);
    if (!gz) { gz = zlib.gzipSync(await fs.readFile(file), { level: 9 }); gzCache.set(key, gz); }
    const etag = `W/"${st.size.toString(16)}-${Math.round(st.mtimeMs).toString(16)}-gz"`;
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', cacheControl);
    if (req.headers['if-none-match'] === etag) return res.status(304).end();
    res.setHeader('Content-Type', type);
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Length', gz.length);
    return res.end(gz);
  };
}
app.use('/vendor/leaflet', gzipStatic(path.join(ROOT, 'node_modules/leaflet/dist'), 'public, max-age=604800'));
app.use('/vendor/chart', gzipStatic(path.join(ROOT, 'node_modules/chart.js/dist'), 'public, max-age=604800'));
app.use(gzipStatic(publicDir));
app.use('/vendor/leaflet', express.static(path.join(ROOT, 'node_modules/leaflet/dist'), { maxAge: '7d' }));
app.use('/vendor/chart', express.static(path.join(ROOT, 'node_modules/chart.js/dist'), { maxAge: '7d' }));
// Which real photos/videos/mascot files exist (so the web app can show placeholders without 404s).
// Read-only: lists file names under public/media/{photos,videos,mascot}. See docs/MEDIA.md.
const MEDIA_DIRS = ['photos', 'videos', 'mascot', 'brands'];
const MEDIA_EXT = /\.(jpe?g|png|webp|avif|gif|svg|mp4|webm)$/i;
let mediaCache = { at: 0, body: null };
app.get('/media/manifest.json', async (_req, res) => {
  if (!mediaCache.body || Date.now() - mediaCache.at > 5000) {
    const out = {};
    for (const dir of MEDIA_DIRS) {
      try { out[dir] = (await fs.readdir(path.join(publicDir, 'media', dir))).filter((f) => MEDIA_EXT.test(f)).sort(); } catch { out[dir] = []; }
    }
    mediaCache = { at: Date.now(), body: out };
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.json(mediaCache.body);
});
app.use(express.static(publicDir, { maxAge: 0, etag: true }));
// Single-page app: every non-API path serves the shell.
app.get('/{*path}', (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  // Only our own HttpErrors (and body-parser's client errors) pick the status. An upstream error that carries
  // the remote server's status (e.g. 429 from a map service) is a failure on our side, not the user's.
  const status = err instanceof HttpError ? err.status : err.expose && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status >= 500) console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
  res.status(status).json({ error: status >= 500 && !(err instanceof HttpError) ? 'Something went wrong on our side. Please try again.' : err.message, ...(err.extra || {}) });
});

async function main() {
  await initDb();
  const server = app.listen(config.port, config.host, () => {
    console.log(`\n  TipidLitro is running → http://localhost:${config.port}`);
    console.log(`  Database: ${config.db.client === 'mysql' ? `MySQL ${config.db.mysql.host}:${config.db.mysql.port}/${config.db.mysql.database}` : config.db.sqlitePath}`);
    console.log(`  Gemini assistant: ${config.keys.gemini ? 'enabled' : 'off (rule-based fallback)'}\n`);
  });
  startScheduler();
  const stop = async () => { server.close(); await closeDb().catch(() => {}); process.exit(0); };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main().catch((err) => {
  console.error('Failed to start TipidLitro:', err.message);
  if (config.db.client === 'mysql') console.error('Check that MySQL/MariaDB is running (XAMPP Control Panel → Start MySQL) and the MYSQL_* settings in .env.');
  process.exit(1);
});
