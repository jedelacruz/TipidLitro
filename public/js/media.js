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
  onboardingVideo: { kind: 'video', file: 'videos/onboarding-video', ratio: 16 / 9, poster: 'onboardingPoster', decorative: true, alt: 'How to plan a trip with TipidLitro', where: 'Help → Take the tour' },
  onboardingPoster: { kind: 'photo', file: 'photos/onboarding-poster', ratio: 16 / 9, alt: '', where: 'Poster for the onboarding video' },
  aboutTeamPhoto: { kind: 'photo', file: 'photos/about-team-photo', ratio: 3 / 2, alt: 'The TipidLitro team', where: 'Help → Who made this' },
  pricesBanner: { kind: 'photo', file: 'photos/prices-banner', ratio: 4, alt: '', where: 'Fuel Prices header' },
  stationsBanner: { kind: 'photo', file: 'photos/stations-banner', ratio: 4, alt: '', where: 'Stations header' },
  garageBanner: { kind: 'photo', file: 'photos/garage-banner', ratio: 4, alt: '', where: 'My Garage header' },
  newsFallbackImage: { kind: 'photo', file: 'photos/news-fallback-image', ratio: 16 / 9, alt: '', where: 'News items without a picture' },
  // v2: landing page, auth and sharing
  landingHeroPhoto: { kind: 'photo', file: 'photos/landing-hero-photo', ratio: 16 / 10, alt: '', where: 'Landing hero (replaces the drawn scene when present)' },
  landingPhoneScreen1: { kind: 'photo', file: 'photos/landing-phone-screen-1', ratio: 9 / 19, alt: 'TipidLitro Trip Planner on a phone', where: 'Landing hero phone frame' },
  landingPhoneScreen2: { kind: 'photo', file: 'photos/landing-phone-screen-2', ratio: 9 / 19, alt: 'TipidLitro Stations on a phone', where: 'Landing (spare phone screenshot)' },
  landingPhoneScreen3: { kind: 'photo', file: 'photos/landing-phone-screen-3', ratio: 9 / 19, alt: 'TipidLitro Price Watch on a phone', where: 'Landing (spare phone screenshot)' },
  landingVideo: { kind: 'video', file: 'videos/landing-video', ratio: 16 / 9, poster: 'landingVideoPoster', decorative: false, alt: 'TipidLitro in one minute', where: 'Landing "See it work" section' },
  landingVideoPoster: { kind: 'photo', file: 'photos/landing-video-poster', ratio: 16 / 9, alt: '', where: 'Poster for the landing video' },
  featurePlanner: { kind: 'photo', file: 'photos/feature-planner', ratio: 12 / 7, alt: 'Trip Planner screenshot', where: 'Landing feature tile: Trip Planner' },
  featurePrices: { kind: 'photo', file: 'photos/feature-prices', ratio: 12 / 7, alt: 'Fuel Prices screenshot', where: 'Landing feature tile: Fuel Prices' },
  featureWatch: { kind: 'photo', file: 'photos/feature-watch', ratio: 12 / 7, alt: 'Price Watch screenshot', where: 'Landing feature tile: Price Watch' },
  featureStations: { kind: 'photo', file: 'photos/feature-stations', ratio: 12 / 7, alt: 'Stations screenshot', where: 'Landing feature tile: Stations' },
  featureGarage: { kind: 'photo', file: 'photos/feature-garage', ratio: 12 / 7, alt: 'My Garage screenshot', where: 'Landing feature tile: Garage & alerts' },
  featureChat: { kind: 'photo', file: 'photos/feature-chat', ratio: 12 / 7, alt: 'Ask Litro chat screenshot', where: 'Landing feature tile: Ask Litro' },
  ogImage: { kind: 'photo', file: 'photos/og-image', ratio: 1200 / 630, alt: '', where: 'Link previews (og:image); also copy it to public/media/photos/og-image.jpg' },
  authPanelImage: { kind: 'photo', file: 'photos/auth-panel-image', ratio: 4 / 5, alt: '', where: 'Sign in / sign up orange panel (replaces the drawn art when present)' },
};

/** Optional mascot on the splash screen (off by default). Set enabled: true once you have mascot art. */
export const SPLASH_MASCOT = { enabled: false, state: 'wave' };

/**
 * Station brand badges. No official logos are bundled: each brand renders as a colored rounded square
 * with initials. To use a real logo you have the rights to, drop public/media/brands/<slug>.svg (or .png)
 * where slug is the brand in lower case with spaces as dashes (e.g. petro-gazz.svg). See docs/MEDIA.md.
 */
export const BRAND_BADGES = {
  Petron: { color: '#1d4ed8', initials: 'PT', logo: null },
  Shell: { color: '#e5a000', initials: 'SH', logo: null },
  Caltex: { color: '#d32f2f', initials: 'CX', logo: null },
  Phoenix: { color: '#f97316', initials: 'PX', logo: null },
  Total: { color: '#c2185b', initials: 'TE', logo: null },
  'Flying V': { color: '#7c3aed', initials: 'FV', logo: null },
  Unioil: { color: '#0e7490', initials: 'UO', logo: null },
  Seaoil: { color: '#0284c7', initials: 'SO', logo: null },
  PTT: { color: '#2563eb', initials: 'PTT', logo: null },
  Cleanfuel: { color: '#16a34a', initials: 'CF', logo: null },
  Jetti: { color: '#ea580c', initials: 'JT', logo: null },
  'Petro Gazz': { color: '#be123c', initials: 'PG', logo: null },
  Independent: { color: '#64748b', initials: 'IND', logo: null },
};
const brandSlug = (b) => String(b).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
/** URL of a brand logo you added (logo field, or public/media/brands/<slug>.svg|png|webp), else null. */
export function brandLogoUrl(brand) {
  const b = BRAND_BADGES[brand];
  if (b?.logo) return b.logo;
  return findFile(`brands/${brandSlug(brand)}`, ['svg', 'png', 'webp']);
}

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
  .then((m) => { manifest = { photos: [], videos: [], mascot: [], brands: [], ...m }; return manifest; });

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
    // Decorative: a silent loop with nothing to click (no controls, picture-in-picture or casting).
    if (m.decorative) { video.loop = true; video.autoplay = true; video.disablePictureInPicture = true; video.setAttribute('disablepictureinpicture', ''); video.setAttribute('disableremoteplayback', ''); video.setAttribute('aria-hidden', 'true'); video.tabIndex = -1; } else video.controls = true;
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
const moverIo = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { for (const e of es) e.target.classList.toggle('paused', !e.isIntersecting); }) : null;
/**
 * Mascot image for a state (decorative: alt=""). size in px. className can add motion:
 * 'float' (gentle bob), 'wave-rock' (rocks like waving), 'pop-in' (springs in once). Looping motion pauses off-screen.
 */
export function mascot(state = 'idle', { size = 48, className = '', alt = '' } = {}) {
  const url = () => findFile(`mascot/${state}`, ['png', 'webp', 'svg']) || `/media/placeholders/mascot-${state}.svg`;
  const img = h('img', { class: `mascot ${className}`, src: url(), alt, width: size, height: size, decoding: 'async', fetchpriority: 'low', style: { width: `${size}px`, height: `${size}px` } });
  if (!manifest) mediaReady.then(() => { img.src = url(); });
  if (moverIo && /\b(float|wave-rock)\b/.test(className)) moverIo.observe(img);
  return img;
}
