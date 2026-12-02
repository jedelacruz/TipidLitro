# TipidLitro — product context

**What it is:** a fuel-cost planning system for the Philippines (web app + Expo mobile app). It turns official DOE weekly pump prices, routing, weather, elevation and station data into one plain answer: what a trip costs in pesos, and whether to fill up now or wait for Tuesday's price change.

**Who uses it:** Filipino commuters, motorcycle riders, jeepney / TNVS / delivery drivers, students and families planning a provincial trip. Many are on mid-range Android phones, on mobile data, often outdoors in bright light. English with Taglish; first-time users are common.

**What success looks like**
- "How much will this trip cost me?" answered in under a minute, peso total first, every assumption shown.
- "Fill up today or wait?" answered in one line on Price Watch.
- "Which station is really cheapest?" = fill-up + detour, not just the sign price.

**Surfaces and modes (impeccable):** Trip Planner, Fuel Prices, Price Watch, Stations, My Garage and the Integration Monitor (admin) are **Operate** surfaces. Help and Fuel News are **Read** surfaces. There is no marketing (Persuade) surface.

**Voice:** plain English with the app's existing Taglish, sentence case, active verbs. Errors say what happened and what to do next; they don't apologize. Keep first-time-user features: the "?" help on every page, ⓘ tips on jargon, the guided tour.

**Constraints:** website is plain HTML/CSS/ES modules (no framework, bundler, CSS framework or TypeScript). Mobile is Expo SDK 58 (JavaScript, Expo Router); add packages only with `npx expo install`. Every README feature and API route must keep working. WCAG AA text contrast. Layout must hold from 375 to 1440 px.

**Design source:** `design/tokens.json` → `npm run tokens`. Direction and rationale: `docs/design-plan.md`. Media slots: `docs/MEDIA.md`.
