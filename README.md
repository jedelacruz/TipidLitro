<div align="center">

<img src="public/media/brand/logo.webp" alt="TipidLitro logo" width="96" />

# TipidLitro

**An Integrated Fuel Cost Planning System for the Philippines**

*Alamin ang gastos bago bumiyahe.* Know what a trip costs before you go.

INTE 301 · Smart Cities and Sustainable Transportation · SDG 11

![Node.js 22.13+](https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=node.js&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL or SQLite](https://img.shields.io/badge/Database-MySQL%20%7C%20SQLite-4479A1?logo=mysql&logoColor=white)
![Expo SDK 58](https://img.shields.io/badge/Mobile-Expo%20SDK%2058-000020?logo=expo&logoColor=white)
![PWA](https://img.shields.io/badge/Web-PWA-F26A1B)

</div>

<p align="center">
  <img src="docs/screenshots/readme/landing.png" alt="TipidLitro landing page" width="900" />
</p>

TipidLitro brings official **DOE pump prices** (every week back to 2017) together with routing, geocoding, weather, elevation, fuel stations, oil-market data, fuel news and an AI assistant, in one website and one mobile app.

Type where you're going and what you drive. You get the distance, travel time, liters (or kWh) and the **peso cost based on this week's DOE price for your city**, with every assumption shown.

> **Runs on both MySQL and SQLite.** SQLite is the default and needs no setup. MySQL / MariaDB (for example XAMPP) takes one setting in `.env`. See [Choose your database](#3-choose-your-database-mysql-or-sqlite).

---

## Contents

1. [Screenshots](#1-screenshots)
2. [Quick start](#2-quick-start-5-minutes)
3. [Choose your database: MySQL or SQLite](#3-choose-your-database-mysql-or-sqlite)
4. [Settings and API keys](#4-settings-and-api-keys-env)
5. [Mobile app (Android and iOS)](#5-mobile-app-android-and-ios)
6. [Hosting it for other people](#6-hosting-it-for-other-people)
7. [Features](#7-features)
8. [How the integration works](#8-how-the-integration-works)
9. [Project structure and REST API](#9-project-structure-and-rest-api)
10. [Commands](#10-commands)
11. [Troubleshooting](#11-troubleshooting)
12. [Data notes and limits](#12-data-notes-and-limits)
13. [Team, credits and references](#13-team-credits-and-references)

---

## 1. Screenshots

| Trip Planner | Fuel Prices |
|---|---|
| <img src="docs/screenshots/readme/planner.png" alt="Trip Planner with a route from SM North EDSA to Tagaytay and its fuel cost" width="440" /> | <img src="docs/screenshots/readme/prices.png" alt="Fuel Prices page with this week's DOE prices for NCR" width="440" /> |
| **Price Watch** | **Stations** |
| <img src="docs/screenshots/readme/price-watch.png" alt="Price Watch with next Tuesday's estimated adjustment" width="440" /> | <img src="docs/screenshots/readme/stations.png" alt="Stations map with nearby stations and their prices" width="440" /> |
| **News** | **My Garage** |
| <img src="docs/screenshots/readme/news.png" alt="Fuel news with headline price pressure" width="440" /> | <img src="docs/screenshots/readme/garage.png" alt="My Garage with monthly spending and budget" width="440" /> |
| **Assistant (Litro)** | **Integration Monitor (admin)** |
| <img src="docs/screenshots/readme/assistant.png" alt="Litro assistant answering a diesel price question" width="440" /> | <img src="docs/screenshots/readme/admin.png" alt="Integration Monitor overview for admins" width="440" /> |
| **Dark mode** | **Phone layout** |
| <img src="docs/screenshots/readme/dark-mode.png" alt="Price Watch in dark mode" width="440" /> | <img src="docs/screenshots/readme/phone-home.png" alt="Landing page on a phone" width="150" /> <img src="docs/screenshots/readme/phone-prices.png" alt="Fuel Prices on a phone" width="150" /> |

---

## 2. Quick start (5 minutes)

**You need:** [Node.js](https://nodejs.org) **22.13 or newer** (built and tested on Node 25) and [Git](https://git-scm.com). That's all: the default database (SQLite) is built into Node.

Open PowerShell (or any terminal) and run these one at a time:

```powershell
git clone https://github.com/jedelacruz/TipidLitro.git
```
```powershell
cd TipidLitro
```
```powershell
npm install
```
```powershell
npm start
```

Open **http://localhost:3000**.

**What happens on the first start:**

1. The server creates the database and its tables by itself.
2. It starts downloading data in the background. The latest ~26 weeks of DOE prices usually arrive within a minute or two, followed by Brent crude, USD/PHP, news and about 2,100 fuel stations.
3. **Create an account** (top right, **Sign up**). **The first account on a database becomes the admin** and unlocks the **Integration Monitor** (`#/admin`).

**Optional: load the full price history (3–4 minutes).** DOE's archive goes back to **January 2017** (450+ weekly reports). Import it once from **Integration Monitor → Data & jobs → Price history → Everything since 2017**, or run:

```powershell
npm run backfill -- all
```

Use `npm run backfill -- 52` for just the last year.

**Optional: check that every outside service is reachable from your network:**

```powershell
npm run check
```

To stop the server, press **Ctrl + C** in its terminal.

---

## 3. Choose your database: MySQL or SQLite

TipidLitro works the same on both. One adapter (`server/db/index.js`) talks to either engine, and you choose with **one setting**, `DB_CLIENT`, in a file called `.env`.

| | **SQLite** (default) | **MySQL / MariaDB** |
|---|---|---|
| Setup | None | MySQL must be installed and running (XAMPP is the easiest on Windows) |
| Where the data lives | One file: `data/tipidlitro.db` | The `tipidlitro` database in MySQL, viewable in phpMyAdmin |
| Good for | Quick demos, one computer | The proposal's MySQL requirement, phpMyAdmin, hosting |
| Prices stored as | Numbers | Exact `DECIMAL` columns |
| Table links | Foreign keys + cleanup triggers | Foreign keys (`ON DELETE CASCADE` / `SET NULL`) |
| Tables | Created and upgraded automatically | Created and upgraded automatically (the database too) |

### Switch to MySQL (XAMPP)

1. Open the **XAMPP Control Panel** and click **Start** next to **MySQL**.
2. In the project folder, copy the example settings file:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Open `.env` in any editor (for example `notepad .env`) and set:
   ```ini
   DB_CLIENT=mysql
   MYSQL_HOST=127.0.0.1
   MYSQL_PORT=3306
   MYSQL_USER=root
   MYSQL_PASSWORD=
   MYSQL_DATABASE=tipidlitro
   ```
   Those are XAMPP's defaults (user `root`, empty password). If your MySQL has a password, put it after `MYSQL_PASSWORD=`.
4. Start the app:
   ```powershell
   npm start
   ```
   The terminal shows `Database: MySQL 127.0.0.1:3306/tipidlitro`. The `tipidlitro` database, its **21 tables** and **10 foreign keys** are created automatically. Browse them at http://localhost/phpmyadmin.

### Switch back to SQLite

Set `DB_CLIENT=sqlite` in `.env` (or delete `.env`) and restart. Your SQLite data in `data/tipidlitro.db` is still there.

### Good to know

- **The two databases are separate.** Switching doesn't copy data. DOE prices download again by themselves, but you need to **sign up again**; the first account on the new database becomes the admin.
- **`.env` is private.** It's in `.gitignore`, so it never goes to GitHub. Each groupmate makes their own from `.env.example`.
- **Tables in the database:** `users`, `sessions`, `vehicle_presets`, `user_vehicles`, `fuel_logs`, `saved_trips`, `fuel_prices`, `price_adjustments`, `doe_documents`, `stations`, `community_prices`, `news_articles`, `market_series`, `forecasts`, `api_cache`, `integration_log`, `job_runs`, `price_alerts`, `notifications`, `trip_logs`, `chat_logs`.
- **Deleting a user** also deletes their sessions, vehicles, fuel log, saved trips, reports, alerts and notifications. Their anonymous trip and chat statistics are kept, without the user link.

---

## 4. Settings and API keys (`.env`)

Every setting is optional. Without a `.env` file, TipidLitro runs on SQLite with free, keyless services. The full list with comments is in [`.env.example`](.env.example). Restart the server after editing `.env`.

| Setting | What it does | Default |
|---|---|---|
| `PORT` | Web server port | `3000` |
| `HOST` | Network interface to listen on. `0.0.0.0` lets phones and other computers on your Wi-Fi connect; `127.0.0.1` allows this computer only | `0.0.0.0` |
| `COOKIE_SECURE` | Set to `true` when the site is served over **HTTPS** | `false` |
| `DB_CLIENT` | `sqlite` or `mysql` (see section 3) | `sqlite` |
| `SQLITE_PATH` | Where the SQLite file is stored | `./data/tipidlitro.db` |
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` | MySQL connection | `127.0.0.1`, `3306`, `root`, *(empty)*, `tipidlitro` |
| `ADMIN_EMAIL` | This email becomes admin when it signs up (the first account always does) | — |
| `ENABLE_SCHEDULER` | Run the automatic sync jobs | `true` |
| `DOE_BACKFILL_WEEKS` | Recent weeks the hourly DOE check covers | `26` |
| `ELECTRICITY_RATE` | ₱ per kWh for electric vehicles | `12.50` |
| `CONTACT_EMAIL` | Identifies the app to OpenStreetMap's Nominatim, as its usage policy asks | — |
| `OSRM_URL`, `OSRM_FALLBACK_URL` | Routing servers (advanced) | public OSRM servers |

**Optional API keys** (all free):

| Key | What it adds | Get one |
|---|---|---|
| `GEMINI_API_KEY` (+ `GEMINI_MODEL`) | The assistant understands free-form English, Filipino and Taglish. Without it, a rule-based parser answers the same kinds of questions | https://aistudio.google.com/apikey |
| `EIA_API_KEY` or `FRED_API_KEY` | Official API access for Brent crude (otherwise FRED's public CSV) | https://www.eia.gov/opendata/register.php · https://fred.stlouisfed.org/docs/api/api_key.html |
| `GNEWS_API_KEY`, `NEWSDATA_API_KEY` | Extra news sources | https://gnews.io · https://newsdata.io |

---

## 5. Mobile app (Android and iOS)

The `mobile/` folder is a **React Native + Expo (SDK 58)** app with the same features and design as the website. It uses the same server, database and accounts.

With the server running (`npm start`), open a **second** terminal:

```powershell
cd mobile
```
```powershell
npm install
```
```powershell
npx expo start
```

Install **Expo Go** on your phone, sign in to a free Expo account in Expo Go and with `npx expo login`, then scan the QR code.

- The phone and the computer must be on the **same Wi-Fi**.
- The first time, **Windows Firewall** asks about Node.js: tick **Private networks** and click **Allow**.
- The app finds the server by itself. If it can't, set the address in **More → Settings → Server**.

Full guide, troubleshooting and how to build an installable APK: **[mobile/README.md](mobile/README.md)**.

---

## 6. Hosting it for other people

TipidLitro is a **Node.js server**, not a static website, so it needs a computer or server that can run `npm start`.

> **GitHub Pages can't run it.** Pages only serves static files; the prices, accounts, routing and assistant all need the server. Use one of the options below.

### Option A — your own computer, same Wi-Fi (classroom demo)

Good for a defense or a demo in one room.

1. Start the app with `npm start` (it already listens on every network interface).
2. Find your computer's address:
   ```powershell
   ipconfig
   ```
   Look for **IPv4 Address** under your Wi-Fi adapter, for example `192.168.1.13`.
3. Others on the same Wi-Fi open `http://192.168.1.13:3000`.
4. If they can't connect: set your Wi-Fi to **Private** in Windows settings and allow **Node.js** in *Windows Defender Firewall → Allow an app through firewall*. Guest Wi-Fi networks often block this; a phone hotspot works.

Keep the computer awake and the terminal open while people use it.

### Option B — your own computer, shared on the internet (free, temporary)

[Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/trycloudflare/) gives your running app a public `https://` link without router or firewall changes. No Cloudflare account is needed for a quick tunnel.

1. Install it once:
   ```powershell
   winget install --id Cloudflare.cloudflared
   ```
2. Start TipidLitro (`npm start`), then in a second terminal:
   ```powershell
   cloudflared tunnel --url http://localhost:3000
   ```
3. Share the `https://….trycloudflare.com` link it prints.

The link works only while both terminals are open, and you get a new link each time. Quick tunnels are meant for testing and demos, not for a permanent site.

### Option C — a VPS (permanent, with your own domain)

For a site that stays online, rent a small Linux server (1 GB RAM is enough), for example from DigitalOcean, AWS Lightsail, Linode or Hetzner, with **Ubuntu 24.04**. Then connect to it with SSH and run:

**1. Install Node.js 22, Git, nginx and (optionally) MySQL**
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git nginx
sudo apt install -y mysql-server     # skip this line to stay on SQLite
```

**2. (MySQL only) Create a database user.** Pick your own password:
```bash
sudo mysql -e "CREATE USER 'tipidlitro'@'localhost' IDENTIFIED BY 'choose-a-strong-password'; GRANT ALL PRIVILEGES ON tipidlitro.* TO 'tipidlitro'@'localhost';"
```

**3. Get the code and install**
```bash
git clone https://github.com/jedelacruz/TipidLitro.git
cd TipidLitro
npm ci --omit=dev
cp .env.example .env
nano .env
```

In `.env`, set at least:
```ini
HOST=127.0.0.1
COOKIE_SECURE=true
# For MySQL:
DB_CLIENT=mysql
MYSQL_USER=tipidlitro
MYSQL_PASSWORD=choose-a-strong-password
```

**4. Keep it running with pm2** (restarts it after crashes and reboots)
```bash
sudo npm install -g pm2
pm2 start npm --name tipidlitro -- start
pm2 save
pm2 startup        # then run the command it prints
```

**5. Put nginx in front.** Create `/etc/nginx/sites-available/tipidlitro`:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
Turn it on:
```bash
sudo ln -s /etc/nginx/sites-available/tipidlitro /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

**6. Add free HTTPS** (point your domain's DNS **A record** at the server's IP first):
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

Open `https://your-domain.com` and sign up: the first account is the admin.

**Updating the server later:**
```bash
cd TipidLitro && git pull && npm ci --omit=dev && pm2 restart tipidlitro
```

The server trusts `X-Forwarded-For` only from the same machine (`trust proxy: loopback`), which is what this nginx setup and Option B use. Rate limits then count each visitor separately.

**Mobile app with a hosted server:** build it with `EXPO_PUBLIC_API_URL=https://your-domain.com`, or type the address in the app under **More → Settings → Server**. See [mobile/README.md](mobile/README.md#5-installable-app-optional-eas-build).

---

## 7. Features

### Made for first-time users
- **Welcome card and a 1-minute guided tour** on the first visit. Restart it any time from **Help → Take the tour**.
- **A "?" button on every page** explains what the page is for, how to use it, and the words it uses.
- **Tap-to-explain tips (ⓘ)** next to jargon such as *common price*, *RON 91*, *km/L*, *rollback* and *number coding*.
- **Only the essentials first.** The planner asks just *Where?* and *Vehicle*; everything else sits under **More options**, with a badge showing how many you've set.
- **Help page** (`#/about`): FAQ, full glossary, and how the system works.
- **English and Taglish** throughout, with plain-language results.

### Trip Planner (`#/plan`)
- **Place search** with autocomplete, **My location**, or **click the map**. Drag the A/B pins to adjust.
  - **Saved places** (★ Home, Work…) and **Recent trips** are one tap away.
- **Multi-stop routes** (up to 8 stops) and **up to 3 alternatives**, tagged recommended / fastest / cheapest.
- **Vehicles:**
  - **32 PH vehicle presets**, including **electric**: e-scooter, e-trike, BYD Dolphin, Nissan Leaf, BYD Atto 3, e-jeepney
  - your **garage vehicles**
  - or any custom km/L or km/kWh
- **Price from your city.** The starting point is reverse-geocoded to pick that NCR city's DOE common price (else the region's). You can also choose **any past DOE week** ("what would this trip have cost in June 2022?") or your own ₱/L.
- **"This trip over the years"** chart: the same trip priced at every DOE week on file (1Y / 3Y / All), with the cost a year ago and the cheapest and priciest weeks.
- **A transparent fuel model** ("Why this estimate"): city/highway blend, traffic (automatic from Manila rush hours, or manual), climbs and descents, rain and wind, aircon, load, driving style, and EV regenerative braking.
- **Total trip cost:** fuel or electricity plus **toll**, **parking** and other costs, and a **fill-up table** (¼, ½, ¾ and full tank).
- **PH-specific warnings:** **MMDA number coding** (enter your plate's last digit), motorcycles under 400cc on expressways, toll roads, ferry legs, rain, stale prices.
- **Extras:** round trip, split cost per person, monthly commute cost, rider/driver mode (earnings vs costs), CO₂, elevation chart and weather.
- **Compare vehicles** on the same route: gas vs diesel vs EV.
- **Budget range ring:** "How far can ₱300 take me?"
- **Open in Google Maps / Waze / Apple Maps / OpenStreetMap.** It remembers your favorite app, uses two-wheeler mode for motorcycles, and includes stops on Google. Also **copy coordinates** or **download GPX** for OsmAnd, Organic Maps, Garmin and others.
- **Share link**, **copy summary** (paste into a group chat to split costs), **save trip**, **print**.

### Fuel Prices (`#/prices`)
- **Any week from 2017 to now**, with a **compare-with** picker: previous week, 4 weeks, 1/3/5 years, or any week. Shows ₱ and % change.
- Regions: NCR, North Luzon, South Luzon, Visayas, Mindanao.
- **Price history** chart with **6M / 1Y / 3Y / 5Y / All** ranges, product toggles, a **per-city** view, low/high stats and **CSV download**.
- **NCR by city** (heat-mapped) and **price range by brand** per city.
- **Weekly adjustments** with a per-company breakdown and the source PDFs.
- **Check DOE now** button, plus when the DOE site was last checked.

### Price Watch (`#/watch`)
- Next Tuesday's adjustment estimate per product, with a range and confidence level.
- **Fill-up advice** ("wait for Tuesday" or "fill up now"), projected NCR pump prices, and the market drivers behind the estimate, with the exact date ranges compared.
- A news pressure gauge, and model accuracy (predicted vs actual).

### Stations (`#/stations`)
- Nearby stations from OpenStreetMap, **nearest first**, priced with **DOE brand ranges for that city** or **community-reported prices**.
- Sort by **best value** (true cost: the fill-up plus the detour fuel there and back), price or distance.
- **Open in** any navigation app, and report prices.

### News (`#/news`)
- Headlines from Google News, Inquirer, Philstar, GMA, Rappler and GDELT, tagged by topic and ▲/▼ price pressure.
- Shows when headlines were last updated, and warns when the latest refresh failed.

### My Garage (`#/garage`, sign-in)
- **Vehicles**, including EVs and an optional plate digit for coding checks.
- **Fuel log** with your real km/L (tank-to-tank method).
- **Monthly budget** with spending so far and a month-end projection.
- **Saved trips**.
- **Price alerts:** RON91 at or below ₱X, diesel at or above ₱Y, "a rollback is expected", "every adjustment notice". Alerts arrive in the **bell** menu, and optionally as desktop notifications while the site is open.

### Assistant "Litro" (button at bottom right)
English, Filipino or Taglish. **Every number comes from the database;** Gemini (if configured) only understands the question and phrases the answer. Examples:
- *"Magkano from Cubao to Tagaytay by Vios?"*
- *"₱300 sa Click, gaano kalayo?"*
- *"Will diesel go up next week?"*
- *"Magkano ang diesel noong June 2022?"*
- *"Vios vs Click vs BYD Dolphin for 40 km"*

### Integration Monitor (`#/admin`, admin only)

| Tab | What's there |
|---|---|
| **Overview** | Tiles for price freshness, last DOE check, healthy integrations, jobs, trips, assistant questions, users and history weeks. A **"needs attention"** list, API calls per hour and trips per day. |
| **Integrations** | Response time (median and 95th percentile), success rate and calls per day for every outside service. Click a card for its recent calls. |
| **Data & jobs** | Freshness of every region, Brent and USD/PHP. DOE reports per year. **History import** with live progress. Scheduled jobs with **Run now**. Every DOE document, with **Re-import**. |
| **Usage** | Anonymous 30-day stats: trips, vehicle types, regions, assistant question types, alerts, community reports. No locations or place names are stored. |
| **Users & reports** | Every account with a **role switch** (at least one admin is always kept). **Moderation** of community price reports. |
| **Tools** | Manual price entry, CSV import, clear cache. |
| **System** | Server, **database engine and size**, which API keys are set (never their values), settings, rows per table, recent outbound calls. |

### Also
- **Dark mode**, a phone layout (bottom navigation, full-height map with a bottom sheet on the planner), and **installable as an app (PWA)** with offline access to the last prices.
- **Security:** scrypt-hashed passwords, HTTP-only session cookies, rate limits on sign-in and other heavy actions (with a "try again in N minutes" message), and input checks on every API.

### Design system
- **One source of truth:** `design/tokens.json` holds every color (light and dark), the type scale, spacing, radius, soft-UI shadows and motion timings. `npm run tokens` writes them into `public/css/app.css` and `mobile/src/lib/theme.js`. Don't edit those generated blocks by hand.
- **Style:** soft UI (neumorphism) used selectively, with orange `#F26A1B` as the brand color, WCAG AA contrast and visible focus rings. Details in [DESIGN.md](DESIGN.md) and [docs/design-plan.md](docs/design-plan.md).
- **Fonts (SIL OFL 1.1, self-hosted):** **Gabarito** for headings, **Onest** for body text and **Martian Mono** for prices. A matching **₱** sign was added to each (`scripts/build-fonts.py`).
- **Brand, photos and the mascot "Litro":** to add or replace an image or video, drop your file at the path listed in [docs/MEDIA.md](docs/MEDIA.md).

---

## 8. How the integration works

```mermaid
flowchart LR
  subgraph EXT[External systems]
    DOE[DOE pages + weekly PDFs]
    OSRM[OSRM routing]
    GEO[Photon / Nominatim]
    METEO[Open-Meteo weather + elevation]
    OVP[Overpass: OSM stations]
    MKT[EIA / FRED, Frankfurter]
    NEWS[Google News RSS, outlets, GDELT]
    GEM[Google Gemini: language only]
  end
  subgraph MID[Middleware: Node.js + Express]
    INT[integrations/*: one adapter per source]
    HTTP[lib/http.js: timeouts, retries, rate limits, call log]
    JOBS[services/jobs: scheduled sync + alerts]
    SVC[services/*: trip model, prices, forecast, assistant]
  end
  DB[(MySQL or SQLite)]
  API[REST API /api/*]
  WEB[Website + PWA]
  APP[Mobile app: Expo]
  EXT --> HTTP --> INT --> DB
  JOBS --> INT
  DB --> SVC --> API
  API --> WEB
  API --> APP
```

**Scheduled jobs**

| Job | Every | What it does |
|---|---|---|
| `doe_latest` | 1 h | New NCR price reports and adjustment notices → recalibrate the forecast → check alerts |
| `doe_regional` | 12 h | Regional field-office reports |
| `doe_backfill` | manual | Imports the DOE archive (back to 2017) |
| `market` | 6 h | Brent crude (EIA → FRED API → FRED CSV) and USD/PHP (Frankfurter) |
| `news` | 1 h | All news sources → remove duplicates → tag topic and direction |
| `forecast` | 3 h | Next Tuesday's adjustment estimate, then alerts |
| `stations` | 7 d | Fuel stations in Metro Manila, Cebu and Davao from OpenStreetMap |
| `cleanup` | 24 h | Prunes old logs, sessions, cache and notifications |

**New DOE data arrives automatically.** A new PDF on doe.gov.ph is usually in the database within 1–2 hours. Then the ticker updates, returning visitors see a **"New from DOE"** banner, the forecast recalibrates and **price alerts** fire. Anyone can also press **Check DOE now** on the Fuel Prices page (at most once per 10 minutes). If a download fails, it's retried on the next run, and a failed job is shown as failed (not as a success) in the Monitor.

**DOE parsing.** DOE publishes PDFs, not an API, and the layout changed several times since 2017. `server/integrations/doe.js` reads each PDF's text **with x/y positions** (pdf.js) and rebuilds the tables:

| Years | Layout |
|---|---|
| 2017 | brand min–max ranges; brand table + "common prices" table |
| 2018 | printed sideways (rotated page) |
| 2019–2022 | city × brand tables, no NCR summary |
| 2023–2026 | city × brand tables with an NCR summary |

Every document and its outcome is recorded in `doe_documents`. Scanned (image-only) PDFs can't be read without OCR; they're listed in the Monitor, and an admin can type that week's prices in by hand.

---

## 9. Project structure and REST API

```
server/
  index.js              Express app, security headers, static files, startup
  config.js             .env loading and defaults
  cli.js                npm run sync / backfill / check / make-admin
  db/                   adapter (SQLite + MySQL), schema, migrations, foreign keys, vehicle presets
  lib/                  http (logging, throttling), cache, auth, utils
  integrations/         doe, pdf, osrm, geocode, openmeteo, overpass, market, news, gemini
  services/             trip model, prices, forecast, alerts, assistant, jobs, monitor, analytics
  routes/api.js         REST API
public/
  index.html, css/app.css, sw.js (offline), manifest.webmanifest (PWA)
  fonts/                Gabarito / Onest / Martian Mono (with an added ₱) + licenses
  illustrations/        original SVG illustrations and vehicle icons
  media/                brand, mascot, photos, videos (see docs/MEDIA.md)
  js/                   app.js, lib.js, ui.js, chat.js, media.js
  js/views/             planner, prices, forecast, stations, news, garage, admin, about
mobile/                 React Native + Expo app (see mobile/README.md)
design/tokens.json      design tokens for web and mobile
docs/                   design plan, media guide, screenshots
scripts/                token, font and illustration builders
```

**REST API (selection)**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/status` | Health, data freshness, last DOE check |
| POST | `/api/trip/estimate` | Routes + liters/kWh + cost (+ `compare`, `priceWeek`, `tollFee`, `plateDigit`, …) |
| GET | `/api/prices/region/:region?week=&compare=` | Prices for any week, compared with any other |
| GET | `/api/prices/weeks?region=` | Every week on file |
| GET | `/api/prices/history?products=&from=&to=&area=` | Weekly history |
| GET | `/api/prices/export.csv?region=&from=&to=&area=` | CSV download |
| POST | `/api/prices/check` | Check the DOE website now |
| GET | `/api/forecast` · `/api/market` · `/api/news` | Forecast, Brent and USD/PHP, headlines |
| GET | `/api/stations?lat=&lng=&radius=&product=` | Stations with DOE or community prices |
| POST | `/api/chat` | Assistant (messages up to 800 characters) |
| * | `/api/auth/*` | Register, login, logout, current user |
| * | `/api/me/*` | Garage, fuel log, alerts, notifications, budget, saved trips |
| * | `/api/admin/*` | Dashboard, monitor, jobs, history import, documents, users and roles, report moderation, manual prices |

---

## 10. Commands

| Command | Does |
|---|---|
| `npm start` | Run the server (port 3000, or `PORT`) |
| `npm run dev` | Run with auto-restart when files change |
| `npm run sync` | Run every sync job once and exit |
| `npm run sync:prices` | Sync DOE prices only |
| `npm run backfill -- all` | Import DOE history back to 2017 (or `-- 52` for one year) |
| `npm run check` | Test every outside service from your network |
| `npm run make-admin -- someone@email.com` | Make a registered user an admin |
| `cd mobile` then `npx expo start` | Run the mobile app in Expo Go |
| `npm run tokens` | Regenerate design tokens (CSS and mobile theme) from `design/tokens.json` |
| `node scripts/make-art.mjs` | Regenerate illustrations and vehicle icons (then `npm run tokens`) |
| `npm run fonts` | Rebuild the fonts with the ₱ sign (needs Python and `pip install fonttools`) |

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| `node:sqlite` error or old Node | Install Node.js **22.13 or newer** and run `node -v` to check. |
| Port 3000 is in use | Stop the other app, or set `PORT=3001` in `.env`. |
| MySQL `ECONNREFUSED` | MySQL isn't running. Start it in the XAMPP Control Panel. |
| MySQL `Access denied` | Set the right `MYSQL_USER` and `MYSQL_PASSWORD` in `.env`. |
| I switched databases and my account is gone | Each database has its own accounts. Sign up again (section 3). |
| No prices after a few minutes | Integration Monitor → **Data & jobs**. Press **Check DOE now** on the Fuel Prices page, or enter prices by hand in **Tools**. |
| Directions say the route service is busy | The free OSRM servers are overloaded. Wait a minute and try again. |
| Stations load slowly outside Metro Manila, Cebu or Davao | Public Overpass servers are sometimes busy. Results are cached, with stored stations as a fallback. |
| "Too many … requests. Try again in N minutes." | A rate limit protects sign-in and heavy actions. Wait the time shown. |
| News shows "GDELT failed" | GDELT limits requests heavily; the other news sources still work. |
| Assistant says "Offline mode" | No `GEMINI_API_KEY` is set. Answers still come from the same data. |
| Old styling after an update | Hard-refresh once with **Ctrl + F5** to update the offline cache. |
| My photo or video doesn't show | Check the file name against [docs/MEDIA.md](docs/MEDIA.md), then hard-refresh. |
| Phone can't reach the server | See the troubleshooting table in [mobile/README.md](mobile/README.md#4-troubleshooting). |

---

## 12. Data notes and limits

- DOE prices are **weekly monitoring results**; individual stations vary. Each price is shown with its week and source PDF.
- **Regional prices** are computed from field-office reports and labelled as estimates.
- **History:** reports before 2019 have NCR-wide prices only; early-2017 "common prices" are estimated from brand ranges; about 30 of the 480+ archived reports are scans and can't be read.
- The **forecast** uses Brent as a free stand-in for MOPS (paid data). It is indicative only.
- **EV electricity** uses a typical residential rate; public chargers cost more.
- **Toll fees** are entered by the user.
- The **number coding check** follows the MMDA window (weekdays 7–10 AM and 5–8 PM). Holidays and LGU exceptions vary.
- TipidLitro is an independent student project and is **not affiliated with the DOE**.

---

## 13. Team, credits and references

**Team:** see the [contributors](https://github.com/jedelacruz/TipidLitro/graphs/contributors) of this repository. The v2 user interface (soft UI design, mascot and brand) came from the `v2-redesign` branch.

**Open-source libraries:** [Express](https://expressjs.com), [mysql2](https://github.com/sidorares/node-mysql2), [pdf.js](https://mozilla.github.io/pdf.js/), [Cheerio](https://cheerio.js.org), [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser), [Leaflet](https://leafletjs.com), [Chart.js](https://www.chartjs.org), [Expo](https://expo.dev) and [React Native](https://reactnative.dev). Fonts: Gabarito, Onest and Martian Mono (SIL Open Font License 1.1). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

**References**

- Department of Energy. (n.d.). *Retail pump prices.* https://doe.gov.ph/data-and-prices/liquid-fuels/retail-pump-prices
- Federal Reserve Bank of St. Louis. (n.d.). *FRED API.* https://fred.stlouisfed.org/docs/api/fred/
- Frankfurter. (n.d.). https://frankfurter.dev
- Google. (n.d.). *Gemini API documentation.* https://ai.google.dev/gemini-api/docs
- Google. (n.d.). *Google Maps URLs.* https://developers.google.com/maps/documentation/urls/get-started
- Waze. (n.d.). *Deep links.* https://developers.google.com/waze/deeplinks
- Apple. (n.d.). *Map links.* https://developer.apple.com/library/archive/featuredarticles/iPhoneURLScheme_Reference/MapLinks/MapLinks.html
- Komoot. (n.d.). *Photon.* https://photon.komoot.io/
- Leaflet. (n.d.). https://leafletjs.com/
- Open-Meteo. (n.d.). *Weather forecast API* and *Elevation API.* https://open-meteo.com/en/docs
- OpenStreetMap Foundation. (n.d.). *Nominatim usage policy.* https://operations.osmfoundation.org/policies/nominatim/
- OpenStreetMap contributors. (n.d.). *Copyright and license.* https://www.openstreetmap.org/copyright
- OpenStreetMap Wiki. (n.d.). *Overpass API.* https://wiki.openstreetmap.org/wiki/Overpass_API
- Project OSRM. (n.d.). *API documentation.* http://project-osrm.org/docs/v5.24.0/api/
- The GDELT Project. (n.d.). https://www.gdeltproject.org/
- U.S. Energy Information Administration. (n.d.). *Open data.* https://www.eia.gov/opendata/
- United Nations. (n.d.). *Goal 11: Sustainable cities and communities.* https://sdgs.un.org/goals/goal11
