# TipidLitro design plan: "Pump Window" soft UI

Status: **approved and implemented** on branch `design/neumorphism-orange`. Short reference: [`DESIGN.md`](../DESIGN.md). Media slots: [`MEDIA.md`](MEDIA.md).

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

## 1. Direction

### The idea
A fuel pump has one thing everyone looks at: **the digit window**, a recessed panel where the peso amount rolls up. That's the one bold element of this design. The peso total on the Trip Planner (and the big prices on Prices and Price Watch) sits in a **sunken "pump window"**: an inset neumorphic panel with large Martian Mono digits that count up when the result arrives. The rest of the UI stays quiet and disciplined around it.

### Soft UI, used selectively
- **Raised** (paired light and dark shadows): only things you can touch, plus one or two key containers per page. That means buttons, vehicle tiles, route options, KPI and price tiles, the bottom nav, the chat button, and the planner panel and result card.
- **Inset (pressed):** active and selected states (selected tab, segmented option, chip, toggle, vehicle tile and route option), input fields (shown as wells), and the pump window.
- **Flat:** tables, charts, long text, the news list, the glossary, admin data and the map. These sit directly on the sand background, separated by space and a hairline where needed. They aren't boxed in cards.
- This avoids the generic "everything is an identical rounded card" look. Depth tells you what you can interact with.

### Accessibility guardrails
- All text meets WCAG AA (4.5:1, or 3:1 for text ≥ 24 px, or ≥ 18.66 px bold). I checked every text token against every surface it sits on (table in section 2).
- **Inputs, buttons, chips and toggles keep a 1 px edge** at ≥ 3:1 against the surface around them, so they still read as controls without the shadow (WCAG 1.4.11).
- **Primary actions are solid orange** (`#F26A1B`) with dark-brown ink (5.6:1) and a 1 px deep-orange edge (`#C4520D`, 3.8:1 against the background), not just extruded.
- **Focus ring:** 2 px solid ring plus a 2 px offset in `--focus` (5.1:1 light, 9.1:1 dark). It's never removed, and it stays visible on inset states.
- Meaning never relies on color alone: ▲/▼ glyphs and the words "hike" and "rollback" go with the red and green.
- Targets are at least 44 × 44 px on touch, with 8 px between them.

### What I checked against "generic AI defaults" (frontend-design review step)
| Risk | Decision |
|---|---|
| Cream + terracotta + serif (a common generated look) | The brief pins cream and orange, so I keep them. To stay distinct, I use a **sand** base (`#F1E7DA`, warmer and more yellow than a gray-cream), a saturated **fuel orange** instead of clay, **no serif**, and the pump window as the signature element. |
| All-caps tracked eyebrow labels | Removed. The app has 6 uppercase rules on the web and 4 on mobile (`.section-title`, `.stat .k`, `th`, `.badge`, …). Labels become sentence-case Onest 600. |
| Monospace for small data labels | Martian Mono only for **big numbers and prices** (₱ totals, liters, km, price tiles, route costs). Small labels stay in Onest. |
| Identical cards with one shadow everywhere | Three depth levels plus flat data areas. Radius scales with hierarchy (10/16/24). |
| `→` on buttons, gradient buttons, glass | None. The current `.welcome` gradient and the topbar `backdrop-filter` blur are removed. |
| Emoji as icons | 41 emoji uses (17 files, web and mobile) get replaced with SVG icons or illustrations. |
| Fade-in on every section | No scroll or entrance animation. Motion only answers what you do, plus one moment: the result reveal and count-up. |

The ui-ux-pro-max `--design-system` search suggested "Aurora UI", Plus Jakarta Sans and scroll storytelling. I rejected all three because the brief pins the style and bans that font, and storytelling is a Persuade pattern. I kept its UX rules: contrast, 44 px targets, CLS, reduced motion, no emoji, and its neumorphism checklist (radius 12–16, two-layer shadows, 150 ms press).

---

## 2. Tokens

There's one source of truth, **`design/tokens.json`**. **`npm run tokens`** (`scripts/build-tokens.mjs`, plain Node with no dependencies) rewrites:
- the block between `/* tokens:start */` and `/* tokens:end */` at the top of `public/css/app.css` (`:root`, the `prefers-color-scheme: dark` block and `[data-theme="dark"]`, so the three stay in sync automatically)
- `LIGHT`, `DARK`, `SERIES`, `TYPE`, `SPACE`, `RADIUS`, `SHADOW` and `MOTION` in `mobile/src/lib/theme.js`, between the same markers. Hand-written exports such as `ThemeContext`, `useTheme` and `BRAND_COLORS` stay outside the markers.

The existing token names (`--brand`, `--brand-strong`, `--surface`, `--muted`, …) stay, so view code keeps working. New tokens are added next to them.

### 2.1 Color

Contrast ratios are text on background / on raised surface / on sunken well / on peach selected.

| Token | Light | AA (bg / surf / well / peach) | Dark | AA (bg / surf / well / peach) | Use |
|---|---|---|---|---|---|
| `--bg` | `#F1E7DA` sand | — | `#26201B` charcoal-brown | — | page base, same as neumorphic "material" |
| `--surface` | `#F6EEE4` | — | `#2D2620` | — | raised elements |
| `--well` (new) | `#E9DDCD` | — | `#1F1A16` | — | inset: inputs, pump window, pressed states |
| `--brand` | `#F26A1B` | fill only (2.5) | `#FF8A3D` | 6.9 / 6.4 / 7.4 / 5.4 | solid primary fills, large display, icons |
| `--brand-strong` | `#A3440A` | 5.1 / 5.4 / 4.6 / 4.8 | `#FF9A57` | 7.7 / 7.1 / 8.2 / 6.0 | small orange text, links, active labels |
| `--brand-ink` | `#2A1606` | 5.6 on brand | `#1F0E02` | 8.0 on brand | text on solid orange |
| `--brand-edge` (new) | `#C4520D` | 3.8 vs bg | `#FFA566` | — | 1 px edge of primary buttons |
| `--brand-soft` (peach) | `#FDDCC4` | — | `#4A2C18` | — | selected and soft-highlight background |
| `--text` | `#2A1E16` | 13.3 / 14.1 / 12.1 / 12.5 | `#F5EBE1` | 13.7 / 12.7 / 14.7 / 10.7 | body text |
| `--muted` | `#64503F` | 6.2 / 6.6 / 5.7 / 5.9 | `#C9B5A5` | 8.2 / 7.6 / 8.7 / 6.4 | secondary text |
| `--faint` | `#6F594A` | 5.4 / 5.7 / 4.9 / 5.1 | `#B39D8A` | 6.2 / 5.8 / 6.7 / 4.9 | tertiary text (still AA) |
| `--edge` (new) | `#97826D` | 3.0 vs bg, 3.2 vs surf | `#85725F` | ≥ 3.0 vs surf | 1 px control outline |
| `--hairline` (was `--border`) | `#E2D4C3` | decorative | `#3A3129` | decorative | dividers in flat areas |
| `--up` / `--red` | `#A82E25` | 5.6 / 5.9 / 5.1 / 5.3 | `#FF8A7A` | 7.0 / 6.5 / 7.5 / 5.5 | ▲ hikes, errors |
| `--down` / `--green` | `#276A2B` | 5.4 / 5.7 / 4.9 / 5.1 | `#6FCF7C` | 8.4 / 7.7 / 9.0 / 6.5 | ▼ rollbacks, savings |
| `--amber` | `#87510A` | 5.4 / 5.7 / 4.9 / 5.1 | `#F2B84B` | 9.0 / 8.3 / 9.6 / 7.1 | warnings |
| `--red-soft` / `--green-soft` / `--amber-soft` | `#F6D9D2` / `#D9EBD4` / `#F5E2BF` | — | `#3D2420` / `#1F3321` / `#3A2C14` | — | alert and verdict backgrounds |
| `--focus` (new) | `#A3440A` | 5.1 | `#FFB27A` | 9.1 | focus ring |

**Removed from the UI chrome:** `--blue`, `--blue-soft` and `--navy`. Info alerts become peach and the B pin becomes `--text` brown. **Kept as data colors:** the oil-company `BRAND_COLORS` for station pins. Those are the companies' own identity colors, so pins pick white or dark ink automatically for contrast (Shell yellow gets dark ink).

**Chart series (warm-first):** RON91 `#E8651A` orange · RON95 `#8A4B23` brown · RON97/100 `#C79A1E` gold · Diesel `#3F7F78` muted teal · Diesel+ `#9C4F6B` plum · Kerosene `#6E7F3A` olive · other `#8C7B6D`. Dark mode uses lighter versions of the same hues. I'll run the palette through the dataviz skill's validator for color-blind separation before using it. Red and green are kept out of the series so they only ever mean hike and rollback.

**NCR heat map:** sequential scale from peach to deep orange (light) and from deep brown to bright orange (dark). Cell text switches between `--text` and `--brand-ink` per cell to stay AA.

### 2.2 Type

| Role | Font | Weights | Why |
|---|---|---|---|
| Headings, display, nav, buttons | **Gabarito** | 700 (600 for buttons and nav) | Geometric with round terminals and a friendly, slightly chunky character that matches soft rounded UI. It isn't on the overused list. |
| Body and UI | **Onest** | 400, 600 | Open shapes with a large x-height, and it stays readable at 12–14 px on cheap screens. It has **tabular figures (`tnum`)** for tables, and Latin-ext covers ñ. |
| Prices and big numbers | **Martian Mono** | 400, 600 | Monospaced digits don't jitter during the count-up, and it has a slightly squared, instrument-panel feel that fits the pump window. Used only at 20 px and above, plus route and price tiles. |

That's three weights across the system (400 / 600 / 700). All three fonts are SIL OFL 1.1.

**Finding: none of the three fonts has a ₱ glyph, and none has ▲ or ▼.** I checked both the Fontsource web files and the full Google TTFs. Without a fix, every peso sign falls back to a system font, so it would look wrong next to Martian Mono in exactly the place that matters most. My fix is to keep the fonts but add the glyphs ourselves: `scripts/build-fonts.py` (fontTools, run once, output committed) subsets each weight to Latin + Latin-ext and **adds a ₱ built from the font's own `P` with two crossbars drawn at its stroke weight**, plus ▲, ▼ and ₂ (for CO₂). It then writes:
- `public/fonts/*.woff2` (web)
- `mobile/assets/fonts/*.ttf` (mobile)

The modified fonts are renamed "Gabarito TL", "Onest TL" and "Martian Mono TL", as the OFL requires for modified versions. If you'd rather not patch fonts, the fallback is a tiny `unicode-range` face with ₱▲▼ taken from Noto Sans (OFL). It's simpler, but the ₱ wouldn't match Martian Mono.

**Loading (web):** six woff2 files, about 15–20 KB each for Latin. I preload the two main weights (Onest 400 and Gabarito 700), use `font-display: swap` with size-adjusted fallbacks to reduce layout shift, and add all six to the service-worker shell cache (cache version bumped).
**Loading (mobile):** the same TTFs through `expo-font` (already installed), using `useFonts` in the root layout while the splash screen stays up.

**Type scale** (6 steps, as CSS variables and as `TYPE` on mobile):

| Token | Size / line height | Font | Use |
|---|---|---|---|
| `--fs-xs` | 12.5 / 16 | Onest 600 | captions, tile labels, chart source line |
| `--fs-sm` | 14 / 20 | Onest 400/600 | secondary text, tables, chips, buttons (small) |
| `--fs-md` | 16 / 24 | Onest 400 | body, inputs (16 px also stops iOS from zooming into inputs) |
| `--fs-lg` | 20 / 26 | Gabarito 700 · Martian Mono 600 for numbers | section titles, tile values, route costs |
| `--fs-xl` | 28 / 34 | Gabarito 700 · Martian Mono 600 | page titles, price-tile prices |
| `--fs-2xl` | 44 / 48 (36 / 40 under 560 px) | Martian Mono 600 | the pump-window peso total, Watch estimate |

The 101 one-off `font-size` and `fontSize` values in web and mobile code get replaced with these tokens.

### 2.3 Spacing, radius, shadows, motion

**Spacing (4-pt):** `--sp-1` 4 · `--sp-2` 8 · `--sp-3` 12 · `--sp-4` 16 · `--sp-5` 20 · `--sp-6` 24 · `--sp-7` 32 · `--sp-8` 48. The page gutter is 16 px on phones and 24 px on desktop.

**Radius (scales with hierarchy):** `--r-sm` 10 (chips inside tiles, inputs, table wrap) · `--r-md` 16 (buttons, tiles, cards) · `--r-lg` 24 (planner panel, sheets, modals, pump window) · `--r-pill` 999 (chips, segmented controls, bottom-nav active pill).

**Shadows** (light source top-left). The light-mode highlight is warm white and the shade is warm brown, never gray or black:

| Token | Light | Dark |
|---|---|---|
| `--raise-sm` | `-3px -3px 8px #FFFAF3CC, 3px 3px 8px #96704C33` | `-2px -2px 6px #FFE2C40B, 3px 3px 8px #0000006B` |
| `--raise` | `-6px -6px 14px #FFFAF3D9, 6px 6px 14px #96704C38` | `-4px -4px 10px #FFE2C40B, 6px 6px 14px #0000006B` |
| `--raise-lg` | `-10px -10px 24px #FFFAF3D9, 12px 12px 28px #96704C42` | `-6px -6px 16px #FFE2C40D, 12px 12px 28px #00000080` |
| `--inset` | `inset 3px 3px 7px #96704C38, inset -3px -3px 7px #FFFAF3CC` | `inset 3px 3px 7px #00000073, inset -2px -2px 6px #FFE2C40A` |
| `--inset-sm` | `inset 2px 2px 4px #96704C33, inset -2px -2px 4px #FFFAF3B3` | `inset 2px 2px 4px #00000066, inset -1px -1px 3px #FFE2C40A` |
| `--float` | `0 10px 28px #50321929` (menus, toasts, popovers stay flat and simple) | `0 10px 28px #00000080` |

**Motion** (based on Emil Kowalski's design-eng skill): `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for UI · `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement · `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` for sheets. Durations: press 140 ms · state change 180 ms · tabs and segmented controls 200 ms · toast and result reveal 220 ms · sheet 250 ms · peso count-up 250 ms. Only `transform` and `opacity` are animated, never `all`, and nothing animates in from `scale(0)` (entries start at 0.96). There is no ease-in. Under reduced motion every duration is 0 and the count-up shows the final number straight away.

---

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
