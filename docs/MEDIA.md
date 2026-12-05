# Brand, photos, videos and the mascot: where they go and how to replace them

Every photo, video and mascot image in TipidLitro is a **named slot**. Slots you have filled show your file; empty slots either hide (where an empty box would look unfinished) or show a labeled placeholder.

There is one config file per app:

| App | Config | Placeholders |
|---|---|---|
| Website | `public/js/media.js` (`MEDIA`, `MASCOT`, `MASCOT_NAME`, `BRAND_BADGES`, `SPLASH_MASCOT`) | `public/media/placeholders/*.svg` |
| Mobile | `mobile/src/lib/media.js` (same slot names) | the same SVGs, bundled in `mobile/src/lib/illustrations.js` |

## How to replace a slot

**Website: drop the file in, nothing else to change.**
1. Save your file with the name in the *Web file* column below. Any of the listed extensions works.
2. Put it in that folder (`public/media/photos/`, `public/media/videos/`, `public/media/mascot/` or `public/media/brands/`).
3. Reload the page. If you use the installed app (PWA), hard-refresh once with Ctrl+F5.

The server lists which files exist at `/media/manifest.json`. Missing files show their placeholder (or hide), so the browser never asks for a file that isn't there.

**Mobile: one line per slot.** Copy the file into `mobile/assets/media/...`, then change that slot's `source: null` to `source: require('../../assets/media/photos/your-file.jpg')` in `mobile/src/lib/media.js`, and restart `npx expo start`.

## Your brand assets (added)

| Asset | Web | Mobile | Made from |
|---|---|---|---|
| App icon / favicon | `public/favicon-64.png`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png` | `mobile/assets/icon.png`, `mobile/assets/favicon.png` | your app icon |
| Maskable / adaptive icon (Android) | `public/icon-maskable-512.png` | `mobile/assets/adaptive-icon.png` (background `#FF7A1F` in `app.json`) | your logo on an orange gradient, inside the safe zone |
| Header mark | `public/media/brand/mark.webp` | — | your app icon |
| Splash logo + wordmark | `public/media/brand/logo.webp`, `public/media/brand/wordmark.webp` (cream `#FFF9ED` background, in `public/index.html`) | `mobile/assets/splash-icon.png` (native splash, `#FFF9ED`) | your splash screen |
| Link preview (og:image) | `public/media/photos/og-image.jpg` (1200 × 630) | — | your Trip Planner feature image |

To change any of these, replace the file with one of the same name and size. The header wordmark is live text ("Tipid" in deep teal, "Litro" in orange), so it stays sharp and switches color in dark mode.

## Colors

Your color system is now the app palette (`design/tokens.json`, then `npm run tokens`): orange `#FF681F` (primary actions, selected states), deep teal `#004B4B` (headings, dark buttons, the road in the art, dark-mode base), amber `#FF9F1C` and yellow `#FFC857` (illustrations, mid-price pins), cream `#FFF8EC` (splash, mascot sticker outlines). Two rules keep text readable (WCAG AA):
- Small text on orange is near-black; white on this orange is only 2.9:1.
- Headlines on orange are deep teal (3.4:1, fine for large text).

## Photo and video slots

| Slot | Status | Where it appears | Web file (any listed extension) | Ratio | Size |
|---|---|---|---|---|---|
| `pricesBanner` | **added** ("FUEL PRICES" banner) | Fuel Prices on the website (the app shows Litro beside the title instead) | `public/media/photos/prices-banner.webp` | 4:1 | 1600 × 400 |
| `garageBanner` | **added** (banner with Litro) | My Garage on the website (the app shows Litro beside the title instead) | `public/media/photos/garage-banner.webp` | 4:1 | 1600 × 400 |
| `stationsBanner` | **added** (same banner); not shown on the web, so the map stays above the fold | mobile Stations | `public/media/photos/stations-banner.webp` | 4:1 | 1600 × 400 |
| `newsFallbackImage` | **added** (pumps with the DOE seal) | Fuel News, items without a picture | `public/media/photos/news-fallback-image.webp` | 16:9 | 800 × 450 |
| `featurePlanner` … `featureChat` (6) | **added** | Landing feature tiles | `public/media/photos/feature-{planner,prices,watch,stations,garage,chat}.webp` | 12:7 | 1200 × 700 |
| `heroPhoto` / `heroVideo` | empty: hidden | Trip Planner welcome card (first visit) | `public/media/photos/hero-photo.*`, `public/media/videos/hero-video.{mp4,webm}` | 16:9 | 1600 × 900 |
| `landingPhoneScreen1` (2, 3 spare) | empty: hidden | Landing hero, a phone frame next to the scene | `public/media/photos/landing-phone-screen-1.*` | 9:19 | 1080 × 2280 |
| `landingHeroPhoto` | empty: the drawn road scene shows | Landing hero (replaces the scene) | `public/media/photos/landing-hero-photo.*` | 16:10 | 1600 × 1000 |
| `landingVideo` (+ `landingVideoPoster`) | empty: a live "checked against DOE" card shows | Landing, "Prices you can trust" | `public/media/videos/landing-video.{mp4,webm}` | 16:9 | 1920 × 1080 |
| `onboardingVideo` (+ `onboardingPoster`) | **added**, two versions recorded from the app: the website gets a landscape walkthrough (landing → trip result → satellite → stations → prices); the app gets a phone-size one | Help, "Watch how it works" (web and app) | web: `public/media/videos/onboarding-video.mp4` (16:9, 1280 × 720, 4.7 MB); app: `mobile/assets/media/videos/onboarding-video.mp4` (390 × 844, 1.8 MB) | 16:9 / portrait | MP4 (H.264) |
| `aboutTeamPhoto` | empty: hidden (web and app) | Help, "Who made this" | `public/media/photos/about-team-photo.*` | 3:2 | 1500 × 1000 |
| `authPanelImage` | empty: Litro greets you instead | Sign in / sign up orange panel | `public/media/photos/auth-panel-image.*` | 4:5 | 960 × 1200 |

Notes:
- Banners show at most 200 px tall on the website and are cropped from the center-right, which keeps Litro and the "FUEL PRICES" text in frame.
- Videos load only when they scroll into view and never autoplay under reduced motion.
- The news fallback image uses the DOE seal. TipidLitro is independent and says so in the footer, so consider an image without the seal if you want to avoid looking official.

## Mascot ("Litro"): added

Your six states are in `public/media/mascot/<state>.webp` (web, 512 × 512) and `mobile/assets/media/mascot/<state>.png` (mobile, 256 × 256). Each one has a cream sticker outline and a soft shadow added, so it reads on orange, gray and dark backgrounds.

| State | Where it appears |
|---|---|
| `wave` | Landing hero (riding on the jeepney), sign-in panel, Trip Planner welcome card, Help tour card, first tour step, chat greeting |
| `happy` | Sign-up panel, a planner result, "Prices you can trust", chat replies, Price Watch "Wait for Tuesday", this week's rollback |
| `celebrate` | A planner result on the recommended route, the landing footer, last tour step, trip saved |
| `thinking` | Calculating a trip, every loading line, the assistant typing, landing feature and FAQ headings, empty station and price lists |
| `worried` | Price Watch "Fill up today", this week's hike, errors, offline, page not found |
| `idle` | Chat button and header, empty lists (trips, vehicles, alerts, news), "How it works" |

Motion: the mascots pop in once, float or rock gently on the landing, sign-in, empty states and loaders, peek into landing sections as you scroll, and stay still under reduced motion. Looping motion pauses when the mascot is off-screen.

To use Litro on the splash screen too, set `SPLASH_MASCOT.enabled = true` in `public/js/media.js`.

## Station brand logos

Logos come only from freely licensed files on Wikimedia Commons; brands without one keep their initials (a colored rounded square, `BRAND_BADGES` in `public/js/media.js`).

| Brand | File | Source and license |
|---|---|---|
| PTT | `public/media/brands/ptt.svg` | "PTT Public Company logo.svg", public domain |
| Shell | `public/media/brands/shell.svg` | "Shell 1994 wordmark.svg", public domain (the wordmark; the shell emblem has no free file) |
| TotalEnergies | `public/media/brands/total.webp` | "Logo TotalEnergies (2021).png", public domain |
| SEAOIL | `public/media/brands/seaoil.webp` | "SEAOIL logo.jpg" by CathySioson, CC BY-SA 4.0 (credited on the Help page) |
| Petron, Caltex, Phoenix, Unioil, Flying V, Jetti, Cleanfuel, Petro Gazz | none: initials | no free current logo on Commons |

To add one, save a logo you have the rights to as `public/media/brands/<brand>.svg` (or `.png`/`.webp`); the file name is the brand in lower case with spaces as dashes, for example `petron.svg`, `flying-v.svg`, `petro-gazz.svg`. Logos are trademarks of their owners.

## News thumbnails

Each headline shows its own picture when one can be found: from the feed itself (RSS media tags, GDELT's social image, GNews/NewsData image fields) or, for direct publisher links, the article page's `og:image`. Google News links can't be followed to the article without a browser, so those items fall back to `newsFallbackImage` (lead story only). Direct feeds from Inquirer, Philstar, GMA, Rappler, Manila Bulletin and BusinessWorld are read first, so when the same story appears twice the version with a picture is kept. Run `node server/cli.js news` to fetch headlines and thumbnails right away.

## Map styles

The Trip Planner map has a Street | Satellite toggle (Street is the default). Street is OpenStreetMap; Satellite is Esri World Imagery with Esri's place-name labels. Attribution for both shows on the map.

## Illustrations

The illustrations are original SVGs in `public/illustrations/` (vehicle icons in `public/illustrations/vehicles/`), generated by `node scripts/make-art.mjs` and copied to the mobile app by `npm run tokens`. Their colors come from CSS variables, so they follow light and dark mode. Moving parts have class names (`wheel`, `road-dashes`, `fuel-level`, `drop`, `price-tag`, `sparkle`) that `public/css/app.css` animates.
