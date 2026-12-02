# TipidLitro design system: "Pump Window" soft UI

Tokens live in `design/tokens.json` and are generated into `public/css/app.css` and `mobile/src/lib/theme.js` by `npm run tokens`. The reasoning, the contrast checks and the per-page decisions are in `docs/design-plan.md`. This file is the short reference.

## The idea
A fuel pump's digit window is the one bold element. The peso total sits in a recessed panel (`.pump` on the web, `Card tone="well"` on mobile) in large Martian Mono digits that count up. Everything around it stays quiet.

## Depth (used selectively)
| Level | Token | Used for |
|---|---|---|
| Raised | `--raise-sm`, `--raise`, `--raise-lg` | Things you touch (buttons, tiles, vehicle and route options, chat button, bottom nav) and one or two key containers per page |
| Inset | `--inset`, `--inset-sm` | Inputs (as wells), the pump window, selected tab, segment, chip or tile, the active nav item |
| Flat | none | Tables, charts, long text, news list, glossary, admin data, maps |
| Float | `--float` | Menus, toasts, tooltips |

## Color
Sand base `--bg #F1E7DA` (dark: `#26201B`). The surface is the same material, slightly lighter. There's one accent, fuel orange: `--brand #F26A1B` for fills and large text, `--brand-strong #A3440A` for small orange text, `--brand-ink #2A1606` for text on orange, and peach `--brand-soft` for selected states. The meaning colors are only `--up` (red ▲ hike), `--down` (green ▼ rollback / saving) and `--amber` (warning). They always come with a glyph and a word. All text tokens meet AA on every surface they sit on. Controls keep a 1px `--edge` (at least 3:1). Focus is a 2px `--focus` ring. Charts use `--series-1…8` (warm-first, no red or green) and `--heat-1…5` (peach to deep orange).

## Type
- Gabarito 600/700: headings, buttons, nav.
- Onest 400/600: body and UI.
- Martian Mono 400/600: prices and big numbers only (20 px and up, tiles, route costs).

Scale: `--fs-xs` 12.5/16 · `--fs-sm` 14/20 · `--fs-md` 16/24 · `--fs-lg` 20/26 · `--fs-xl` 28/34 · `--fs-2xl` 44/48. Labels are sentence case (no all-caps). All three fonts carry an added ₱ (`scripts/build-fonts.py`).

## Shape and space
Radius scales with hierarchy: `--r-sm` 10 (inputs, small chips), `--r-md` 16 (buttons, tiles), `--r-lg` 24 (panels, sheets, pump window), `--r-pill` (chips, segmented controls). Spacing is on a 4-pt scale (`--sp-1…8`). Touch targets are at least 44 px.

## Motion
Only `transform` and `opacity` animate. Press-in is `scale(.97)` over 140 ms. Tabs and segments take 200 ms, toasts and the result reveal 220 ms, sheets 250 ms on `--ease-drawer`, and the peso count-up 250 ms. `--ease-out` is `cubic-bezier(.23,1,.32,1)`, and there is no ease-in. There are no scroll or entrance animations on sections. Reduced motion sets every duration to 0 (web) or skips the animation (mobile `useReducedMotion`).

## Components (web class → mobile component)
`.btn` / `Btn` · `.btn.primary` · `.seg` / `Seg` · `.tabs` / `Tabs` · `.chip` / `Chip` · `.change-chip` / `ChangeChip` · `.tile`, `.stat` / `Stat` · `.kpi-tile` / `Kpi` · `.pump` · `.veh-tile` · `.route-opt` · `.verdict` (Price Watch) · `.empty` / `Empty` (illustration + optional mascot) · `.loading` / `Loading` (mascot "thinking") · `.skeleton` / `Skeleton` · `.media` / `MediaImage`, `MediaVideo` · `.mascot` / `Mascot` · `.dense` (admin: lighter and flatter).

## Don't
Glassmorphism, gradient buttons, emoji used as icons, a second accent color, blue in the UI chrome (oil-company pin colors are data, not chrome), all-caps eyebrows, monospace for small labels, or animations on every section.
