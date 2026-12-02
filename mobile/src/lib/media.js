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
  onboardingVideo: { kind: 'video', ratio: 16 / 9, source: null, poster: 'onboardingPoster', decorative: false, alt: 'How to plan a trip with TipidLitro' },
  onboardingPoster: { kind: 'photo', ratio: 16 / 9, source: null, alt: '' },
  aboutTeamPhoto: { kind: 'photo', ratio: 3 / 2, source: null, alt: 'The TipidLitro team' },
  pricesBanner: { kind: 'photo', ratio: 4, source: null, alt: '' },
  stationsBanner: { kind: 'photo', ratio: 4, source: null, alt: '' },
  garageBanner: { kind: 'photo', ratio: 4, source: null, alt: '' },
  newsFallbackImage: { kind: 'photo', ratio: 16 / 9, source: null, alt: '' },
};

/**
 * Mascot art per state: square transparent PNG, e.g. require('../../assets/media/mascot/idle.png').
 * null shows the labeled placeholder.
 */
export const MASCOT = {
  idle: null, // chat button, chat avatar, empty states
  happy: null, // savings, rollback expected
  thinking: null, // calculating a trip, assistant typing
  worried: null, // price hike expected, warnings
  celebrate: null, // trip saved, goal met, end of onboarding
  wave: null, // welcome, first onboarding slide
};
