// One place for every photo, video and mascot image in the mobile app (same slot names as the web's
// public/js/media.js). See docs/MEDIA.md.
//
// To replace a placeholder: put your file in mobile/assets/media/... and change that slot's `source`
// from null to require('../../assets/media/...'). Metro bundles files at build time, so a missing file
// cannot be detected at runtime; while `source` is null the labeled placeholder is shown.

/** The assistant/mascot's name ("Ask Litro"). Change it here (and in public/js/media.js for the web). */
export const MASCOT_NAME = 'Litro';

/** Named media slots. ratio = width / height. For videos, `poster` names the photo slot used as poster. */
export const MEDIA = {
  heroPhoto: { kind: 'photo', ratio: 16 / 9, source: null, alt: 'A rider and a jeepney on a sunny Philippine road' },
  // e.g. source: require('../../assets/media/videos/hero-video.mp4')
  heroVideo: { kind: 'video', ratio: 16 / 9, source: null, poster: 'heroPhoto', fallback: 'heroPhoto', decorative: true, alt: '' },
  onboardingVideo: { kind: 'video', ratio: 390 / 844, source: require('../../assets/media/videos/onboarding-video.mp4'), poster: 'onboardingPoster', decorative: false, alt: 'How to plan a trip with TipidLitro' },
  onboardingPoster: { kind: 'photo', ratio: 390 / 844, source: require('../../assets/media/photos/onboarding-poster.jpg'), alt: '' },
  aboutTeamPhoto: { kind: 'photo', ratio: 3 / 2, source: null, alt: 'The TipidLitro team' },
  pricesBanner: { kind: 'photo', ratio: 4, source: require('../../assets/media/photos/prices-banner.jpg'), alt: '' },
  stationsBanner: { kind: 'photo', ratio: 4, source: require('../../assets/media/photos/stations-banner.jpg'), alt: '' },
  garageBanner: { kind: 'photo', ratio: 4, source: require('../../assets/media/photos/garage-banner.jpg'), alt: '' },
  newsFallbackImage: { kind: 'photo', ratio: 16 / 9, source: require('../../assets/media/photos/news-fallback-image.jpg'), alt: '' },
};

/**
 * Mascot art per state: square transparent PNG, e.g. require('../../assets/media/mascot/idle.png').
 * null shows the labeled placeholder.
 */
export const MASCOT = {
  idle: require('../../assets/media/mascot/idle.png'), // chat button, chat avatar, empty states
  happy: require('../../assets/media/mascot/happy.png'), // savings, rollback expected
  thinking: require('../../assets/media/mascot/thinking.png'), // calculating a trip, assistant typing
  worried: require('../../assets/media/mascot/worried.png'), // price hike expected, warnings
  celebrate: require('../../assets/media/mascot/celebrate.png'), // trip saved, goal met, end of onboarding
  wave: require('../../assets/media/mascot/wave.png'), // welcome, first onboarding slide
};

/**
 * Station brand badges (same as the web). Logos only from freely licensed Wikimedia Commons files
 * (PTT, Shell wordmark, TotalEnergies: public domain; SEAOIL: CathySioson, CC BY-SA 4.0). The rest show initials.
 */
export const BRAND_BADGES = {
  Petron: { color: '#1d4ed8', initials: 'PT', logo: null },
  Shell: { color: '#e5a000', initials: 'SH', logo: require('../../assets/media/brands/shell.png') },
  Caltex: { color: '#d32f2f', initials: 'CX', logo: null },
  Phoenix: { color: '#f97316', initials: 'PX', logo: null },
  Total: { color: '#c2185b', initials: 'TE', logo: require('../../assets/media/brands/total.png') },
  'Flying V': { color: '#7c3aed', initials: 'FV', logo: null },
  Unioil: { color: '#0e7490', initials: 'UO', logo: null },
  Seaoil: { color: '#0284c7', initials: 'SO', logo: require('../../assets/media/brands/seaoil.png') },
  PTT: { color: '#2563eb', initials: 'PTT', logo: require('../../assets/media/brands/ptt.png') },
  Cleanfuel: { color: '#16a34a', initials: 'CF', logo: null },
  Jetti: { color: '#ea580c', initials: 'JT', logo: null },
  'Petro Gazz': { color: '#be123c', initials: 'PG', logo: null },
  Independent: { color: '#64748b', initials: 'IND', logo: null },
};
