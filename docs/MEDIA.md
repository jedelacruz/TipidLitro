# Photos, videos and the mascot: where they go and how to replace them

Every photo, video and mascot image in TipidLitro is a **named slot**. Right now each slot shows a labeled placeholder, so you can see exactly where your file will appear and what size it should be.

There is one config file per app:

| App | Config | Placeholders |
|---|---|---|
| Website | `public/js/media.js` (`MEDIA`, `MASCOT`, `MASCOT_NAME`) | `public/media/placeholders/*.svg` |
| Mobile | `mobile/src/lib/media.js` (same slot names) | the same SVGs, bundled in `mobile/src/lib/illustrations.js` |

## How to replace a slot

**Website: drop the file in, nothing else to change.**
1. Save your file with the name in the *Web file* column below. Any of the listed extensions works.
2. Put it in that folder (`public/media/photos/`, `public/media/videos/` or `public/media/mascot/`).
3. Reload the page. If you use the installed app (PWA), hard-refresh once with Ctrl+F5.

The server lists which files exist at `/media/manifest.json`. Missing files show their placeholder, so the browser never asks for a file that isn't there (no 404 errors).

**Mobile: one line per slot.**
1. Copy your file into `mobile/assets/media/photos/`, `.../videos/` or `.../mascot/` (create the folder if needed).
2. In `mobile/src/lib/media.js`, change that slot's `source: null` to `source: require('../../assets/media/photos/hero-photo.jpg')` (use your own path). For the mascot, change `idle: null` to `idle: require('../../assets/media/mascot/idle.png')`, and so on.
3. Restart `npx expo start` so Metro picks up the new file.

Metro bundles files at build time, so the app can't check for a missing file while it's running. While `source` is `null`, the placeholder shows.

## Photo and video slots

| Slot | Kind | Where it appears | Web file (any listed extension) | Ratio | Recommended size and format | Max size |
|---|---|---|---|---|---|---|
| `heroPhoto` | photo | Trip Planner welcome card (first visit); poster for `heroVideo` | `public/media/photos/hero-photo.{webp,avif,jpg,jpeg,png}` | 16:9 | 1600 × 900, WebP or JPG | 250 KB |
| `heroVideo` | video (decorative) | Trip Planner welcome card. Replaces the photo when present. Muted, looped, `playsinline`; it doesn't autoplay under reduced motion (a play button shows instead). | `public/media/videos/hero-video.{mp4,webm}` | 16:9 | 1280 × 720, H.264 MP4, 6–12 s, no audio needed | 3 MB |
| `onboardingVideo` | video (content) | Help: "Watch how it works", and the last mobile onboarding slide. Has controls and never autoplays. | `public/media/videos/onboarding-video.{mp4,webm}` | 16:9 | 1920 × 1080, H.264 MP4 with AAC audio, about 1 minute | 8 MB |
| `onboardingPoster` | photo | Poster frame shown before `onboardingVideo` plays | `public/media/photos/onboarding-poster.{webp,jpg,png}` | 16:9 | 1600 × 900 | 200 KB |
| `aboutTeamPhoto` | photo | Help: "Who made this" | `public/media/photos/about-team-photo.{webp,jpg,png}` | 3:2 | 1500 × 1000 | 300 KB |
| `pricesBanner` | photo | Fuel Prices, under the page title | `public/media/photos/prices-banner.{webp,jpg,png}` | 4:1 | 1600 × 400 | 180 KB |
| `stationsBanner` | photo | Stations, under the page title | `public/media/photos/stations-banner.{webp,jpg,png}` | 4:1 | 1600 × 400 | 180 KB |
| `garageBanner` | photo | My Garage, under the page title | `public/media/photos/garage-banner.{webp,jpg,png}` | 4:1 | 1600 × 400 | 180 KB |
| `newsFallbackImage` | photo | Fuel News: the lead story (sources don't send images) | `public/media/photos/news-fallback-image.{webp,jpg,png}` | 16:9 | 800 × 450 | 80 KB |

Notes:
- Every slot keeps its aspect ratio, so a photo of a different shape is cropped to fill rather than stretched. Keep the subject near the center.
- The banners are cropped to at most 160 px tall on the website, so use wide, calm images without text in them.
- Decorative videos must look fine with no sound. Write alt text for content photos in the `alt` field in `media.js` (web) or `lib/media.js` (mobile).
- Videos load only when they scroll into view (`preload="none"`), so they don't slow the first page load.

## Mascot ("Litro")

The mascot is not designed yet. Every state shows a labeled placeholder ("MASCOT — idle"). The name is set in one place per app: `MASCOT_NAME` in `public/js/media.js` and in `mobile/src/lib/media.js`. "Ask Litro", the chat header and the tour all read it from there.

| State | Where it appears | Web file | Mobile line in `lib/media.js` |
|---|---|---|---|
| `idle` | Chat button, chat header and replies, empty states (News, Stations), middle tour steps | `public/media/mascot/idle.png` | `idle: require('../../assets/media/mascot/idle.png')` |
| `happy` | Price Watch "Wait for Tuesday" (rollback expected), new DOE prices imported, price reported | `public/media/mascot/happy.png` | `happy: …` |
| `thinking` | Trip calculation loading (with the skeleton), every loading line, the assistant typing, the estimate not ready | `public/media/mascot/thinking.png` | `thinking: …` |
| `worried` | Price Watch "Fill up today" (hike expected) | `public/media/mascot/worried.png` | `worried: …` |
| `celebrate` | Trip saved, last tour step, last onboarding slide | `public/media/mascot/celebrate.png` | `celebrate: …` |
| `wave` | Trip Planner welcome card, first tour step, first onboarding slide, chat greeting, signed-out garage | `public/media/mascot/wave.png` | `wave: …` |

Format: square PNG with a transparent background, 512 × 512, under 60 KB each (WebP and SVG also work on the web). Keep the character centered with about 8% padding, because it's shown from 26 px (toasts) up to 88 px (Price Watch). It sits on orange (chat button), cream and dark-brown backgrounds, so check it on all three.

## Illustrations (already original, replace if you like)

The illustrations are original SVGs in `public/illustrations/` (vehicle icons in `public/illustrations/vehicles/`), generated by `node scripts/make-art.mjs`. To swap one, replace the SVG file with the same name. To keep dark mode working, color the shapes with the classes used in the existing files (`i-l` line, `i-o` orange, `i-p` peach, `i-c` cream, `i-s` shade, `i-g` ground). Then run `npm run tokens` to copy the art into the mobile app.
