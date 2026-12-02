# TipidLitro design plan: v2 "bold soft UI"

Status: v1 implemented on `design/neumorphism-orange`; **v2 in progress on `design/v2-bold`** (sections 1–2 are v2; later sections describe v1 structure that v2 keeps). Short reference: [`DESIGN.md`](../DESIGN.md). Media slots: [`MEDIA.md`](MEDIA.md).

Two places where the build differs from this plan:
- woff2 files are written with `wawoff2` (WebAssembly, no install script) instead of `ttf2woff2`. It does the same job, and nothing has to be compiled on a fresh clone.
- The installed agent skills (`.claude/skills/`, `.claude/agents/`, `skills-lock.json`) are git-ignored, as decided in section 8.

This is a design upgrade only. Every feature, API route and behavior in README.md stays as it is. The website stays plain HTML/CSS/ES modules with no framework, no bundler and no CSS framework. The mobile app stays Expo SDK 58 JavaScript.

---

## 0. Product context (also becomes `PRODUCT.md` for the impeccable skill)

- **Who uses it:** Filipino commuters, motorcycle riders, jeepney, TNVS and delivery drivers, students, and families planning a provincial trip. Many are on mid-range Android phones, on mobile data, often outdoors in bright light.
- **What success looks like:** "How much will this trip cost me?" answered in pesos in under a minute, and "Should I fill up today or wait for Tuesday?"
- **Modes (impeccable):** Planner, Prices, Watch, Stations, Garage and Admin are **Operate** surfaces, so precision and familiarity matter more than expression there. Help and News are **Read** surfaces. There is no Persuade (marketing) surface, so there's no landing-page hero, no scroll storytelling and no "AI landing page" patterns.
- **Voice:** plain English with Taglish where the app already uses it, sentence case and active verbs. Error messages say what happened and what to do, without apologizing.

---

## 1. v2 direction: "bold soft UI" (replaces the v1 "Pump Window" style)

v1 shipped as a recolor: cream controls on cream cards on a cream page, so nothing led the eye (see `docs/references/current-ui.png`). v2 keeps neumorphism only for things you press, and puts them on the bold, high-contrast structure of the Fuel Finder references (`docs/references/ref-fuelfinder-*.jpg`), with Fuel Buddy's warmth (`ref-fuelbuddy.jpg`) for the landing, auth, onboarding and splash.

- **Why the references read as real products:** one loud accent used for a job (selected filter, primary action, locality), not for decoration; dense rows where the price is the biggest thing on the card; uppercase small addresses; a strict rhythm of pill controls; color that means something (green = cheapest, red = expensive).
- **Why current-ui reads as generated:** one surface tone everywhere, every element raised the same amount, orange tints instead of orange fills, a mono face on every small number, and soft shadows doing the job that contrast should do.
- **Base is neutral, not cream:** light `#ECEDF0` (shade `#C5C9D1`, highlight `#FFFFFF`), dark `#111113` (shade `#050506`, highlight `#1D1D21`). Data sits on flat cards (`#FFFFFF` / `#1A1A1E`) with a hairline and at most a 1–2 px shadow.
- **Neumorphic = pressable only:** vehicle and fuel tiles, chips and segmented tracks, toggles, icon buttons, the bottom nav, floating pills, steppers, the result dial and landing feature tiles. Station cards, lists, news, charts, tables, admin, modals and sheets stay flat.
- **Guardrails:** every control also has a visible 1 px edge; selected = solid orange fill with `#111` text; pressed = inset + `scale(.97)`; focus = 2 px orange ring with offset; all text meets WCAG AA in both themes (`npm run tokens` output was checked pair by pair).
- **Orange `#F25C0A`** fills the one primary action per area, the selected chip and the active segment; secondary pills get a 1.5 px orange outline; small orange text uses `--brand-strong` (`#B23F00` light, `#FF8540` dark). White on orange is only for 40 px+ headlines (3.3:1, large text).
- **Type works harder:** Gabarito 800 for headings and prices, 900 for landing/auth/splash headlines; Onest 400/500/600 for UI; tabular figures from the fonts themselves (Martian Mono is gone from the web UI).
- **One gradient only:** the PriceRangeBar (green → amber → red). The splash, landing hero and auth panel use solid orange with a white curve, in both themes.
- **Motion answers actions:** presses spring back, indicators slide, the ₱ total counts up, results rise in once, the route draws, pins drop. Illustrations animate only on the landing, splash, loaders and empty states, pause off-screen, and stay still under reduced motion.
- **Themes:** light is the default for every visitor; dark is opt-in from the theme button and remembered. A screen is always fully one theme (the diagonal split in the Fuel Finder store image is marketing, not UI).

## 2. Tokens

All values live in [`design/tokens.json`](../design/tokens.json) and are generated into `public/css/app.css` and `mobile/src/lib/theme.js` by `npm run tokens`:
- color per theme (`bg`, `surface`, `card`, `well`, `brand*`, `hero`, text ramp, `edge` for 3:1 control boundaries, `line` and `hairline`, meaning colors);
- shadows per theme: `neu-raise-sm`, `neu-raise`, `neu-raise-lg`, `neu-inset`, `neu-inset-sm`, `neu-inset-brand`, `flat-card`, `float`;
- type scale `xs` 12 → `3xl` 60, weights 400–900; radius `pin` 8, `sm` 12, `md` 16 (cards), `tile` 20, `pill`;
- motion: `fast` 120 ms, `base` 200 ms, `slow` 320 ms, `ease-out`, `ease-in-out`, a CSS `linear()` spring for sheets and presses, and native spring configs for Reanimated.


## 3. Components (web `.css` and `ui.js`, mobile `ui.js`)

| Component | Treatment |
|---|---|
| `.btn` | Raised-sm, 1 px `--edge`, `--r-md`, 44 px min height. `:active` switches to inset and `scale(0.97)` in 140 ms. `.primary` is solid orange with brand ink and an orange edge, and pressing deepens it to `--brand-edge` with an inset. |
| `.seg`, `.tabs.pills` | A well track (inset) with a raised thumb that **slides** (transform) to the chosen option. Selected text is brand-strong, with `aria-selected` kept as it is. |
| `.tabs` (underline style) | Becomes the same well-and-thumb pattern, so there's one tab style across the app. |
| `.chip`, `button.chip.on` | Pill shape, flat with an edge. When on, it's inset with a peach fill and brand-strong text. |
| Inputs, selects | Inset well, 1 px edge, 16 px text. On focus, the edge turns brand-strong and the focus ring appears. |
| Toggles and checkboxes | Custom switch: a well track and a raised knob that becomes orange when on. A native `<input type=checkbox>` stays underneath for accessibility. |
| `.card` | Raised only for key containers. A new `.card.flat` (already exists) becomes the default for data. `.section` gets a `flat` option. |
| KPI and price tiles | Raised-sm, Martian Mono values, change chip ▲/▼. |
| Pump window (new) | `--well` background, `--inset`, `--r-lg`, ₱ total in Martian Mono `--fs-2xl`, label underneath. |
| Modals and sheets | Raised-lg, `--r-lg`. Phones get a bottom sheet with a grab handle. Enter with translateY plus opacity at 250 ms on the drawer curve. |
| Toast | Flat `--float`, slides up 8 px and fades in over 220 ms. Errors in red get a `role="alert"`. |
| Skeleton | Well color with a soft sheen, no gray gradient. Disabled under reduced motion. |
| Empty state `empty()` | The emoji parameter becomes an illustration key. Each shows an illustration, a title, one line of guidance and an action. |
| Tip ⓘ and "?" help | Kept. Restyled: raised-sm circle, 44 px hit area on touch, tooltip uses `--float`. |
| Icons | The inline SVG icon set in `lib.js` and `ui.js` gets redrawn at 1.75 px stroke with round caps in the illustration linework style. New icons: vehicle types, ▲/▼, mascot fallback. |

---

## 4. Illustrations

**Style:** "sticker shop" soft shapes. That means rounded geometric forms with no sharp corners, flat fills in orange `#F26A1B`, peach `#FDDCC4`, cream `#FFF6EC` and sand `#E9DDCD`, plus 2 px warm-brown linework (`#5A3A26`) with round caps and joins. Each has one soft shade layer (a darker peach shape offset down and right, matching the neumorphic light source) and a blurred oval ground shadow. There are no gradients, no people's faces (the mascot covers character) and no copyrighted characters. Subjects come from Philippine roads: jeepney, tricycle, underbone motorcycle, pump nozzle, kilometer post, rain cloud and toll plaza.

**Dark mode:** linework and fills use `currentColor` and CSS custom properties (`--ill-line`, `--ill-fill`, …) inside the SVG. The files are inlined at runtime, so the same file restyles for dark mode (lighter linework, deeper fills).

**Files** (`public/illustrations/*.svg`, about 2–6 KB each, viewBox 240 × 180):

| File | Where |
|---|---|
| `planner-hero.svg` | Trip Planner empty state and welcome: a road curving from pin A to pin B past a kilometer post, with a motorcycle and a jeepney |
| `empty-trips.svg` | Garage → Saved trips (folded map with a dashed route) |
| `empty-garage.svg` | Garage → no vehicles (an empty parking slot with a key tag) |
| `empty-alerts.svg` | Garage → no alerts, empty notifications (a bell with a price tag) |
| `empty-stations.svg` | Stations → none found (a pin with a magnifier over a blank map) |
| `empty-news.svg` | News → no headlines (a folded newspaper with ▲▼) |
| `empty-prices.svg` | Prices → no prices yet or still downloading (a nozzle and an hourglass) |
| `error.svg` | Error states (a detour sign and a cone) |
| `offline.svg` | Offline banner and states (a pump with an unplugged cord) |
| `locked.svg` | Admin → admins only |
| `tour-where.svg`, `tour-vehicle.svg`, `tour-result.svg`, `tour-more.svg` | Guided tour and mobile onboarding steps |
| `watch-hike.svg`, `watch-rollback.svg` | Price Watch verdict: price tag rising with ▲, or falling with ▼ and coins |
| `help.svg` | Help page header (a signpost) |
| `vehicles/*.svg` (13 small icons) | Vehicle picker: scooter, underbone, big bike, tricycle, e-trike, sedan, hatchback, SUV, pickup, van, jeepney, EV car, bus/UV |

**Mobile:** the same SVG files. `npm run tokens` also generates `mobile/src/lib/illustrations.js`, which exports each file as an XML string. An `<Illustration name="empty-trips" />` component renders it with `SvgXml` from `react-native-svg` (already installed, so no new package and no metro transformer). Theme colors are swapped in as props.

---

## 5. Photos, videos and mascot (placeholders)

### 5.1 One media config
- **Web:** `public/js/media.js` exports `MASCOT_NAME = 'Litro'`, `MEDIA` (named slots → `{ src, placeholder, alt, ratio, kind }`) and `MASCOT` (state → `{ src, placeholder, alt }`). It also exports the helpers `mediaImg(slot)`, `mediaVideo(slot)` and `mascot(state, size)`, which are the only way views render media.
- **Mobile:** `mobile/src/lib/media.js` uses the same slot names, the same `MASCOT_NAME` and the same helpers as components (`<MediaImage slot>`, `<MediaVideo slot>`, `<Mascot state>`).

### 5.2 How "replace by dropping a file" works without 404s
- **Web:** a tiny read-only route, **`GET /media/manifest.json`**, lists which real files exist under `public/media/{photos,videos,mascot}`. It's a cached `fs.readdir` inside `server/index.js`, with no new API under `/api`. `media.js` fetches it once (the service worker caches it). If a slot's real file exists, it's used. Otherwise the placeholder SVG is shown, and the browser never requests a missing file, so no console errors. You replace a slot by dropping `hero-photo.jpg` (or `.webp`/`.png`) into `public/media/photos/`, then reloading.
- **Mobile:** Metro bundles assets at build time and can't check for files at runtime. Each slot in `mobile/src/lib/media.js` has one line, `source: null`, and to replace it you change it to `source: require('../../assets/media/photos/hero-photo.jpg')`. While it's `null`, the placeholder SVG renders. `docs/MEDIA.md` gives the exact line for each slot.

### 5.3 Slots

| Slot | Kind | Where | Ratio and recommended size |
|---|---|---|---|
| `heroPhoto` | photo | Trip Planner welcome card (first visit) and the empty result area on desktop | 16:9, 1600 × 900, WebP/JPG ≤ 250 KB |
| `heroVideo` | video, decorative | Same spot. If present it replaces the photo, plays muted and looped with `playsinline`, and uses `heroPhoto` as its poster. | 16:9, 1280 × 720 MP4 (H.264) ≤ 3 MB, 6–12 s |
| `onboardingVideo` | video, content | Help → "Take the tour" card and the last mobile onboarding slide. It has controls and doesn't autoplay. | 9:16 on mobile / 16:9 on web, 1080 × 1920 or 1920 × 1080, ≤ 8 MB |
| `aboutTeamPhoto` | photo | Help → "Who made this" | 3:2, 1500 × 1000, ≤ 300 KB |
| `pricesBanner` | photo | Fuel Prices page header strip | 4:1, 1600 × 400, ≤ 180 KB |
| `stationsBanner` | photo | Stations page header strip | 4:1, 1600 × 400, ≤ 180 KB |
| `garageBanner` | photo | My Garage header strip (signed-in and signed-out) | 4:1, 1600 × 400, ≤ 180 KB |
| `newsFallbackImage` | photo | News cards with no image from the source | 16:9, 800 × 450, ≤ 80 KB |

Placeholders are SVGs in `public/media/placeholders/` (mirrored for mobile): a sand background with a soft inset frame, an orange camera or play glyph and the text **"HERO PHOTO — 1600×900 · 16:9"**. Their aspect ratio matches the slot, so swapping in a real photo causes no layout shift. The banners have reserved height (`aspect-ratio`) and are lazy-loaded below the fold.

**Video rules:** `preload="none"`, and the `src` is only attached once the slot scrolls into view and the file exists in the manifest. A decorative video autoplays (muted, looped) only when `prefers-reduced-motion` isn't set; otherwise the poster is shown with a play button. A content video always has `controls` and never autoplays. **Mobile:** `expo-video` (SDK 58's video module, included in Expo Go, installed with `npx expo install expo-video`), using `useVideoPlayer` and `VideoView`. A poster image overlay hides on `onFirstFrameRender`, and a `statusChange` error falls back to the poster. Autoplay is off when reduce-motion is enabled (`AccessibilityInfo`).

### 5.4 Mascot "Litro" (placeholders only)
States: `idle`, `happy`, `thinking`, `worried`, `celebrate` and `wave`. Real art goes in `public/media/mascot/<state>.png` (transparent PNG, square, 512 × 512, ≤ 60 KB) and `mobile/assets/media/mascot/<state>.png`. Placeholders are square SVGs in a dashed rounded frame labeled **"MASCOT — idle"** (and so on), with a simple neutral silhouette so the layout reads correctly. It's clearly not a character design.

| Where | State |
|---|---|
| Chat button (avatar beside "Ask Litro") and the chat header | `idle` |
| Bot message avatar | `idle` (`thinking` while typing) |
| Guided tour pop-up, first step / other steps / last step | `wave` / `idle` / `celebrate` |
| Mobile onboarding slides | `wave`, then `idle`, `celebrate` |
| Empty states (alongside the illustration, small) | `idle` |
| Trip calculation loading (with a skeleton result card) | `thinking` |
| Trip saved toast, budget goal met | `celebrate` |
| Price Watch verdict: "Fill up now" (hike coming) / "Wait" (rollback coming) / neutral | `worried` / `happy` / `idle` |
| Savings: cheapest route chosen, rollback week | `happy` |

The name lives in exactly one place per platform (`MASCOT_NAME`). Copy like "Ask Litro" and "Litro is checking prices…" is built from it.

---

## 6. Per-page changes

### 6.1 Trip Planner (`#/plan`), highest priority

**Desktop (≥ 900 px)**
```
┌ topbar ───────────────────────────────────────────────────────────────┐
│ ticker (fixed 36 px row, skeleton until loaded; "New from DOE" swaps in here) │
├────────────────────────┬──────────────────────────────────────────────┤
│ ▢ PANEL (raised, r24)  │                                              │
│  Where? A ●──── B ●    │                 MAP (flat, r24)              │
│  [★ Home][Work][Recent]│                                              │
│  Vehicle               │                                              │
│  (Moto)(Car)(EV)(Mine) │  ← segmented: category                       │
│  ▢▢▢▢  tiles + icons   │                                              │
│  ▸ More options  (3)   │  ← collapsed, count badge                    │
│  [ Calculate ]  orange │                                              │
├────────────────────────┤                                              │
│ ╔ PUMP WINDOW ═══════╗ │                                              │
│ ║  ₱ 1,284.50        ║ │                                              │
│ ║  total trip cost   ║ │                                              │
│ ╚════════════════════╝ │                                              │
│ [ 18.4 L ][ 92 km ][ 1h 50m ]  soft tiles                             │
│ One plain sentence…    │                                              │
│ ┌Recommended┐┌Fastest┐┌Cheapest┐  route options, same columns        │
│ │ ₱1,284    ││ ₱1,320││ ₱1,201 │  cost · time · km · Δ vs recommended │
│ Tabs: Why · Costs · Weather · Over the years · Compare                │
└────────────────────────┴──────────────────────────────────────────────┘
```

**Phone (< 900 px): full-height map with a bottom sheet**
```
┌──────────────────────┐
│ topbar               │
│ ticker               │
│                      │
│        MAP           │   map fills the viewport (100dvh minus chrome)
│                      │
│ ╭──── ═══ ────────╮  │   sheet, 3 snap points:
│ │ Where to?       │  │   peek (search field only)
│ │ A ● …  B ● …    │  │   half (form)
│ │ Vehicle tiles   │  │   full (results, auto-snaps after Calculate)
│ ╰─────────────────╯  │
│ ▣ Plan ▢ Prices ▢ …  │   neumorphic bottom nav
└──────────────────────┘
```
- The sheet is vanilla JS: pointer-event drag with velocity snapping, `transform: translateY` only, and the drawer curve. The handle is a real `<button>` (with `aria-expanded`) that cycles the snap points, so keyboard and screen-reader users don't need to drag. Dragging the map never drags the sheet.
- **Vehicle picker:** a radiogroup of neumorphic tiles (icon, name, km/L) filtered by a category segmented control (Motorcycle / Car / Jeepney & UV / Electric / My garage), plus a "Custom km/L" tile. The selected tile is inset with an orange ring. Arrow keys move between tiles. The existing `vehicleSel` logic stays as the data model, and the tour target moves to the grid.
- **Loading:** a skeleton result card (pump window, tiles and route columns as soft wells) with mascot `thinking` and the existing copy "Finding routes and checking prices, hills and weather…". The spinner is removed.
- **Reveal:** the result card fades in and rises 8 px (220 ms), then the peso total counts up (250 ms, Martian Mono so the digits don't jitter). Recalculating after a change skips the reveal and only counts from the old to the new number.
- The welcome card uses `heroPhoto`/`heroVideo` and `planner-hero.svg` and keeps "Take the tour". The emoji in the welcome steps (📍 and others) become icons.
- Kept: the "?" help, ⓘ tips, More options with a count badge, the budget-range ring, the "over the years" chart, share, copy, save, print, GPX and "Open in…".

### 6.2 Fuel Prices (`#/prices`) and Price Watch (`#/watch`)
- **Weekly change tiles** for each product: product name, price (Martian Mono `--fs-xl`), and a change chip "▲ ₱1.20 hike" in red or "▼ ₱0.85 rollback" in green, with the comparison label.
- **One chart style:** `makeChart()` in `lib.js` becomes the only way charts are built. It sets the same font, gridlines (hairline), tooltip (surface, `--float`, Martian Mono values, ▲/▼ colors) and series colors from the tokens, and redraws on theme change. A shared `chartCaption()` adds **"Source: DOE, week of 24 Nov 2026"** under every chart. Charts sit flat on the background.
- **NCR city heat map:** the new sequential scale with per-cell ink, and a legend. Checked in both themes.
- **Price Watch verdict card:** mascot (`worried`, `happy` or `idle`) next to the verdict headline in Gabarito ("Fill up today" / "Wait for Tuesday" / "No big change"), a one-line reason, and the `watch-hike` or `watch-rollback` illustration. The estimate goes in a pump window. The confidence chip, gauge, drivers and accuracy table are kept but flattened.
- `pricesBanner` strip under the page header.

### 6.3 Stations (`#/stations`)
- **List ↔ Map** segmented toggle on phones. On desktop both show side by side, with the toggle hidden.
- Each station row shows **true cost** in Martian Mono: `₱1,250.00 fill-up + ₱18.40 detour = ₱1,268.40`, with the ⓘ tip kept.
- **Brand-colored pins:** a pill in the oil company's color with automatic white or dark ink and a cream outline. The selected pin is larger and has an orange ring. The list rows have a matching brand dot.
- `stationsBanner`. The empty state uses `empty-stations.svg` with the "widen the radius" action.

### 6.4 Navigation and chrome
- **Topbar:** solid `--bg` (the blur is removed). The desktop nav is a well track where the active route is a raised orange-text pill, so it's clearly the active one, with `aria-current="page"` added.
- **Bottom nav (< 1100 px):** a raised bar with icon and label, items at least 44 × 56 px, the active item inset with an orange icon and label, and bottom safe-area padding.
- **Ticker:** a fixed 36 px row with skeleton chips until data arrives and `overflow-x: auto` with no wrap, so it never shifts the layout.
- **"New from DOE" banner:** renders inside the ticker row (the same 36 px) as a peach strip with "See prices" and "Dismiss" buttons, instead of pushing the page down.
- **Chat button:** solid orange, mascot avatar plus "Ask Litro" (the label hides under 560 px and an `aria-label` stays). The panel is a raised-lg sheet.
- **Footer:** flat, `--faint`.

### 6.5 Garage, News, Help, Admin
- **Garage:** tokens and components applied. Vehicles become tiles with vehicle icons, the fuel log stays a flat table, the budget gets a progress well, and empty states use illustrations. `garageBanner`.
- **News:** flat list on the background with a hairline between items, ▲/▼ pressure chips and `newsFallbackImage` for items with no image. `empty-news.svg`.
- **Help:** `help.svg` header, FAQ as flat accordions, the glossary, a tour card with `onboardingVideo`, `aboutTeamPhoto`, and the architecture diagram restyled flat.
- **Admin:** a `.dense` scope with lighter treatment: `--raise-sm` only on KPI tiles, 1 px edges, flat tables and charts, tighter spacing (`--sp-3`), and no illustrations except `locked.svg`. It stays readable at 1280 px with 7 tabs.

### 6.6 Mobile app (Plan, Prices, Watch, Stations, More, Garage, Chat, Onboarding)
- `theme.js` is generated from tokens: `LIGHT`/`DARK` with the new keys (`well`, `edge`, `focus`, …), `TYPE` (the same 6 steps plus `fontFamily`), and `SPACE`, `RADIUS`, `SHADOW` and `MOTION`.
- **Shadows:** React Native 0.88 supports the `boxShadow` style, including multiple and `inset` shadows. I'll check the RN docs before relying on it. If inset isn't supported on a platform, the fallback is a well color plus a 1 px darker top-left edge.
- `ui.js` components (`Card`, `Btn`, `Chip`, `Seg`, `Tabs`, `Toggle`, `Input`, `Kpi`, `Stat`, `Empty`, `Loading`, `Sheet`, `ToastHost`) are restyled. Press feedback is `scale(0.97)` with `Animated` and `useNativeDriver` (no new package). A `useReducedMotion()` hook (`AccessibilityInfo`) turns all of it off.
- **Tab bar:** a custom `tabBar` with a raised bar, inset active pill, icon and label, and 44 pt targets.
- **Plan:** a pump-window hero, vehicle tile grid and mascot `thinking` skeleton. The map with a bottom sheet replaces the stacked layout.
- `Empty` gets `illustration` and `mascot` props instead of an emoji. The 24 mobile emoji uses are replaced.
- New: `<Illustration>`, `<MediaImage>`, `<MediaVideo>` (expo-video) and `<Mascot>`. Onboarding slides use the tour illustrations, `wave`, and `onboardingVideo` on the last slide.
- Fonts load with `useFonts` in `src/app/_layout.js`, and the splash stays up until they're ready.

---

## 7. Implementation order (small commits on this branch)
1. Tooling: `design/tokens.json`, `scripts/build-tokens.mjs`, `npm run tokens`, font build script and font files.
2. Web base: tokens in `app.css`, typography, controls, cards and shadows, motion and reduced-motion.
3. Web chrome: topbar, nav, bottom nav, ticker and banner without layout shift, chat button, toasts, modals.
4. Illustrations, media config, manifest route, placeholders and mascot (web).
5. Trip Planner (phone sheet, vehicle tiles, pump window, routes, skeleton and mascot).
6. Prices and Price Watch (tiles, the one chart style, heat map, verdict card).
7. Stations (toggle, true cost, pins).
8. Garage, News, Help and Admin.
9. Mobile: theme, fonts, components and tab bar.
10. Mobile screens, illustrations, `expo-video` media and mascot.
11. Docs: `docs/MEDIA.md`, README updates, `PRODUCT.md` and `DESIGN.md` (for impeccable).
12. Verification: 375 / 768 / 1280 px in light and dark on every page, Leaflet maps and charts in both themes, a run through every feature in the README, Lighthouse mobile on the planner (A11y ≥ 95, Perf ≥ 85), `npx impeccable detect` with fixes, and `npx expo lint` plus `npx expo-doctor`.

**Performance budget for Lighthouse ≥ 85:** two preloaded fonts (~35 KB), illustrations inlined (≤ 6 KB each and loaded only where needed), Leaflet and Chart.js stay `defer`, videos `preload="none"` and lazy, banners lazy with a reserved ratio, and no new JS libraries on the web.

---

## 8. Decisions I need from you
1. **₱ glyph:** patch the three fonts with a matching ₱ (recommended), or use the simpler Noto Sans fallback for ₱▲▼?
2. **New dev tooling:** the font script uses Python `fontTools` (already on your machine). Writing woff2 needs either `pip install brotli` or the `ttf2woff2` npm devDependency. I'd use the npm one, so everything stays in `package.json`.
3. **Installed skill files:** the installers added `.claude/skills/`, `.claude/agents/` and `skills-lock.json` to the repo folder (untracked). Should I leave them out of git (recommended), or commit them so teammates get the skills too?
4. **New `GET /media/manifest.json` route:** OK to add it? It's read-only, lists only filenames under `public/media`, and isn't under `/api`.

---

## 9. Ideas, not built
Shown nowhere in the UI because the backend or data doesn't support them yet:
- Forgot password / password reset (no reset endpoint or email sender).
- Social sign-in (Google, Facebook).
- Favorite stations (the star on station cards is not shown until favorites exist).
- Station amenities (24 h, car wash, toilets) and opening hours: not in the data.
- "Report a wrong price" on station cards: the app has community price reports, but no per-station correction flow.
- Per-station price timestamps for "stale prices to the bottom": station prices are DOE city/brand ranges, so freshness is shown per DOE week instead.
