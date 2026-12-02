// One place for every photo, video and mascot image in the web app (see docs/MEDIA.md).
//
// To replace a placeholder: drop your file at the path in `file` (any of the listed extensions
// works, e.g. public/media/photos/hero-photo.jpg) and reload. No code change is needed: the server
// lists which files exist at /media/manifest.json, and anything missing shows its labeled placeholder
// from public/media/placeholders/ instead (so the browser never requests a missing file).
import { h, icon } from './lib.js';

/** The assistant/mascot's name, used in "Ask Litro", "Litro is checking prices…" and so on. Change it here. */
export const MASCOT_NAME = 'Litro';

const IMG_EXT = ['webp', 'avif', 'jpg', 'jpeg', 'png'];
const VID_EXT = ['mp4', 'webm'];

/**
 * Named media slots. file: path under public/media without extension. ratio: width / height.
 * kind: photo | video. For videos, `poster` names the photo slot used as the poster image.
 */
export const MEDIA = {
  heroPhoto: { kind: 'photo', file: 'photos/hero-photo', ratio: 16 / 9, alt: 'A rider and a jeepney on a sunny Philippine road', where: 'Trip Planner welcome card' },
  heroVideo: { kind: 'video', file: 'videos/hero-video', ratio: 16 / 9, poster: 'heroPhoto', fallback: 'heroPhoto', decorative: true, alt: '', where: 'Trip Planner welcome card (replaces the photo when present)' },
  onboardingVideo: { kind: 'video', file: 'videos/onboarding-video', ratio: 16 / 9, poster: 'onboardingPoster', decorative: false, alt: 'How to plan a trip with TipidLitro (1-minute video)', where: 'Help → Take the tour' },
  onboardingPoster: { kind: 'photo', file: 'photos/onboarding-poster', ratio: 16 / 9, alt: '', where: 'Poster for the onboarding video' },
  aboutTeamPhoto: { kind: 'photo', file: 'photos/about-team-photo', ratio: 3 / 2, alt: 'The TipidLitro team', where: 'Help → Who made this' },
  pricesBanner: { kind: 'photo', file: 'photos/prices-banner', ratio: 4, alt: '', where: 'Fuel Prices header' },
  stationsBanner: { kind: 'photo', file: 'photos/stations-banner', ratio: 4, alt: '', where: 'Stations header' },
  garageBanner: { kind: 'photo', file: 'photos/garage-banner', ratio: 4, alt: '', where: 'My Garage header' },
  newsFallbackImage: { kind: 'photo', file: 'photos/news-fallback-image', ratio: 16 / 9, alt: '', where: 'News items without a picture' },
};

/** Mascot states → where they appear. Real art: public/media/mascot/<state>.png (square, transparent). */
export const MASCOT = {
  idle: 'Chat button, chat avatar, empty states',
  happy: 'Savings, rollback expected, cheapest route',
  thinking: 'Calculating a trip, assistant typing',
  worried: 'Price hike expected, warnings',
  celebrate: 'Trip saved, budget goal met, end of the tour',
  wave: 'Welcome, first tour step, onboarding',
};

// ---------------------------------------------------------------- manifest
let manifest = null;
export const mediaReady = fetch('/media/manifest.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : {}))
  .catch(() => ({}))
  .then((m) => { manifest = { photos: [], videos: [], mascot: [], ...m }; return manifest; });

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function findFile(file, exts) {
  if (!manifest) return null;
  const [dir, base] = file.split('/');
  const list = manifest[dir] || [];
  for (const ext of exts) {
    const name = `${base}.${ext}`;
    const hit = list.find((f) => f.toLowerCase() === name);
    if (hit) return `/media/${dir}/${hit}`;
  }
  return null;
}
const placeholderFor = (slot) => `/media/placeholders/${slot}.svg`;

/** URL for a photo slot: the real file if it exists, else the placeholder. */
export function mediaUrl(slot) {
  const m = MEDIA[slot];
  return (m && findFile(m.file, IMG_EXT)) || placeholderFor(slot);
}
export const hasMedia = (slot) => {
  const m = MEDIA[slot];
  return !!(m && findFile(m.file, m.kind === 'video' ? VID_EXT : IMG_EXT));
};

/** <img> for a photo slot inside a box with the slot's aspect ratio (no layout shift). */
export function mediaImg(slot, { className = '', lazy = true, alt } = {}) {
  const m = MEDIA[slot];
  const box = h('div', { class: `media ${className}`, style: { aspectRatio: String(m.ratio) } });
  const img = h('img', { alt: alt ?? m.alt, decoding: 'async', loading: lazy ? 'lazy' : 'eager', src: mediaUrl(slot) });
  box.append(img);
  if (!manifest) mediaReady.then(() => { img.src = mediaUrl(slot); });
  return box;
}

/**
 * Video slot. Shows the poster until the video is in view. Decorative videos play muted and looped
 * (never under reduced motion, where a play button appears instead). Content videos get controls.
 * If the file does not exist yet, only the poster placeholder shows.
 */
export function mediaVideo(slot, { className = '', eager = false } = {}) {
  const m = MEDIA[slot];
  // Poster: the real poster photo if there is one, else a labeled placeholder (the fallback slot's, if set).
  const posterSrc = () => (m.poster && hasMedia(m.poster) ? mediaUrl(m.poster) : placeholderFor(m.fallback || slot));
  const box = h('div', { class: `media ${className}`, style: { aspectRatio: String(m.ratio) } });
  const posterImg = h('img', { alt: m.decorative ? '' : m.alt, decoding: 'async', loading: eager ? 'eager' : 'lazy', fetchpriority: eager ? 'high' : undefined, src: posterSrc() });
  box.append(posterImg);
  const mount = () => {
    const src = findFile(m.file, VID_EXT);
    if (!src) return; // no video yet: keep the poster/placeholder
    const video = h('video', { playsinline: true, preload: 'none', poster: posterSrc(), 'aria-label': m.alt || undefined });
    video.muted = !!m.decorative;
    if (m.decorative) { video.loop = true; video.setAttribute('aria-hidden', 'true'); } else video.controls = true;
    const start = () => {
      video.src = src;
      posterImg.replaceWith(video);
      if (m.decorative && !reduceMotion()) video.play().catch(() => {});
    };
    if (m.decorative && reduceMotion()) {
      const play = h('button', { class: 'play', type: 'button', 'aria-label': 'Play video' }, icon('play'));
      play.addEventListener('click', () => { play.remove(); start(); video.play().catch(() => {}); });
      box.append(play);
      return;
    }
    if (!('IntersectionObserver' in window)) { start(); return; }
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '200px' });
    io.observe(box);
  };
  if (manifest) mount(); else mediaReady.then(() => { posterImg.src = posterSrc(); mount(); });
  return box;
}

/** Mascot image for a state (decorative: alt=""). size in px. */
export function mascot(state = 'idle', { size = 48, className = '', alt = '' } = {}) {
  const url = () => findFile(`mascot/${state}`, ['png', 'webp', 'svg']) || `/media/placeholders/mascot-${state}.svg`;
  const img = h('img', { class: `mascot ${className}`, src: url(), alt, width: size, height: size, decoding: 'async', style: { width: `${size}px`, height: `${size}px` } });
  if (!manifest) mediaReady.then(() => { img.src = url(); });
  return img;
}
