# TipidLitro — Run it locally with MySQL, features, APIs and Q&A

A step-by-step guide for running **everything** on your own Windows computer with the **XAMPP MySQL** database, a tour of every feature and API, and practice questions and answers for the project defense.

**Contents**

1. [One-time setup (about 15 minutes)](#part-1--one-time-setup-about-15-minutes)
2. [Every day: start and stop](#part-2--every-day-start-and-stop)
3. [Try every feature (demo checklist)](#part-3--try-every-feature-demo-checklist)
4. [Features](#part-4--features)
5. [APIs: outside services and TipidLitro's own REST API](#part-5--apis)
6. [Database](#part-6--database)
7. [Q&A for the defense](#part-7--qa-for-the-defense)
8. [Problems and fixes](#part-8--problems-and-fixes)

---

## Part 1 — One-time setup (about 15 minutes)

### Step 1. Install the tools

| Tool | Why | Get it |
|---|---|---|
| **Node.js 22.13 or newer** (LTS is fine) | Runs the TipidLitro server | https://nodejs.org |
| **Git** | Downloads the code from GitHub | https://git-scm.com |
| **XAMPP** | Gives you MySQL (MariaDB) and phpMyAdmin | https://www.apachefriends.org |

Check Node and Git in PowerShell:

```powershell
node -v
```
```powershell
git --version
```

`node -v` must print **v22.13** or higher.

### Step 2. Get the code

Skip this step if you already have the `TipidLitroFinal` folder.

```powershell
cd $HOME\Desktop
```
```powershell
git clone https://github.com/jedelacruz/TipidLitro.git
```
```powershell
cd TipidLitro
```

### Step 3. Install the packages

In the project folder:

```powershell
npm install
```

### Step 4. Start MySQL

1. Open the **XAMPP Control Panel**.
2. Click **Start** next to **MySQL**. It turns green and shows port **3306**.
3. Optional, to use phpMyAdmin: click **Start** next to **Apache** too.

You don't need to create the database yourself. TipidLitro does it.

### Step 5. Tell TipidLitro to use MySQL

```powershell
Copy-Item .env.example .env
```
```powershell
notepad .env
```

Find the database lines and make them say:

```ini
DB_CLIENT=mysql
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=tipidlitro
```

Save and close Notepad. Leave `MYSQL_PASSWORD=` empty unless you gave XAMPP's MySQL a password.

### Step 6. Start TipidLitro

```powershell
npm start
```

You should see:

```
  TipidLitro is running → http://localhost:3000
  Database: MySQL 127.0.0.1:3306/tipidlitro
  Gemini assistant: off (rule-based fallback)
```

On the first start the server creates the `tipidlitro` database, its **21 tables** and **10 foreign keys**. It then downloads data in the background: prices, Brent crude, the peso rate, news and about 1,500 fuel stations.

### Step 7. Open it and create the admin account

1. Open **http://localhost:3000** in Chrome or Edge.
2. Click **Sign up** (top right) and create your account.
3. **The first account on the database becomes the admin.** You'll see **Integration Monitor** in your account menu (`#/admin`).

### Step 8. Load the full price history (recommended, 3–4 minutes)

DOE has weekly reports back to **January 2017**. Import them once, using either option:

- In the app: **Integration Monitor → Data & jobs → Price history → Everything since 2017**
- In a **second** PowerShell window, in the project folder:
  ```powershell
  npm run backfill -- all
  ```

This needs the DOE website (doe.gov.ph) to be reachable. See [Part 8](#part-8--problems-and-fixes) if it isn't.

### Step 9 (optional). Turn on the smart assistant

Without a key, the assistant uses a rule-based parser and still answers the main question types. For free-form English, Filipino and Taglish:

1. Get a free key at https://aistudio.google.com/apikey
2. In `.env`, set `GEMINI_API_KEY=your-key`
3. Stop the server (**Ctrl + C**) and run `npm start` again.

Other optional keys (Brent from EIA/FRED, extra news from GNews/NewsData) are listed in `.env.example`. Everything works without them.

### Step 10 (optional). The mobile app

With the server running, open a **second** PowerShell window:

```powershell
cd mobile
```
```powershell
npm install
```
```powershell
npx expo start
```

Install **Expo Go** on your phone, sign in to a free Expo account, and scan the QR code. The phone and the computer must be on the **same Wi-Fi**. The first time, allow Node.js through Windows Firewall on **Private networks**. Full guide: [mobile/README.md](../mobile/README.md).

### Step 11 (optional). Look inside the database

With Apache and MySQL running in XAMPP, open **http://localhost/phpmyadmin** and choose **tipidlitro** on the left.

---

## Part 2 — Every day: start and stop

**Start**

1. XAMPP Control Panel → **Start** MySQL.
2. In PowerShell:
   ```powershell
   cd $HOME\Desktop\TipidLitroFinal
   ```
   ```powershell
   npm start
   ```
3. Open **http://localhost:3000**.

**Stop**

1. In the PowerShell window running the server, press **Ctrl + C**.
2. XAMPP Control Panel → **Stop** MySQL.

**Tips**

- Use `npm run dev` instead of `npm start` while editing code: the server restarts by itself when you save a file.
- After pulling new code from GitHub (`git pull`), run `npm install` once, then start again.
- To go back to SQLite (no XAMPP needed), set `DB_CLIENT=sqlite` in `.env` and restart. Each database keeps its own accounts.

---

## Part 3 — Try every feature (demo checklist)

Use this as a run-through before the defense. Each line names where to click and what you should see.

| # | Feature | How to show it | What you should see |
|---|---|---|---|
| 1 | Landing page | Open `http://localhost:3000/#/home` | Hero, this week's DOE adjustment, links to plan and prices |
| 2 | Trip cost | **Trip Planner**: From *SM North EDSA*, To *Tagaytay*, vehicle *Toyota Vios*, **Calculate cost** | About 69 km, about 6.7 L, the peso cost, time, CO₂ |
| 3 | Why this estimate | Scroll the result, open **Why this estimate** | Traffic, climb, weather, aircon and load factors |
| 4 | Compare vehicles | **More options → Compare** or the compare button | Same trip for car, motorcycle and EV |
| 5 | Budget range | **How far can ₱300 take me?** | A ring on the map |
| 6 | Number coding | **More options**: enter a plate's last digit, pick a weekday rush hour | Coding warning |
| 7 | Open in maps / GPX | **Open in…** | Google Maps, Waze, Apple Maps, OSM, GPX download |
| 8 | Prices this week | **Fuel Prices → This week** | RON91, RON95, RON97/100, Diesel, Diesel Plus, Kerosene |
| 9 | Compare weeks | **Change week**, then compare with a year ago | ₱ and % change |
| 10 | History chart + CSV | **Fuel Prices → History** | Chart with ranges, CSV download |
| 11 | By city and brand | **Fuel Prices → By city & brand** | Heat-mapped NCR cities, brand ranges |
| 12 | Adjustments | **Fuel Prices → Adjustments** | Weekly hikes and rollbacks with source PDFs |
| 13 | Check DOE now | **Check DOE now** button | "Checked DOE just now" or a clear error |
| 14 | Price Watch | **Price Watch** | Next Tuesday's estimate, range, confidence, fill-up advice |
| 15 | Stations | **Stations → Nearest** (allow location) or **Search** | Stations on a map, nearest first, price per liter |
| 16 | Report a price | Open a station → report price (signed in) | Saved; shows as a community price |
| 17 | News | **News** | Headlines with topic chips, ▲/▼ pressure, freshness line |
| 18 | Assistant | **Ask Litro** (bottom right): *"Magkano ang diesel noong June 2022?"* | An answer with the DOE number |
| 19 | Garage: vehicles | **My Garage → Vehicles → Add** | Vehicle saved |
| 20 | Fuel log | **Fuel log → Add** two full-tank fill-ups | Real km/L appears |
| 21 | Budget | **Settings**: monthly budget | Spent, projected, ₱ left |
| 22 | Alerts | **Alerts → Add**: RON91 at or below ₱60 | Alert listed; notifications go to the bell |
| 23 | Save a trip | Planner result → **Save** | Appears in **Saved trips** |
| 24 | Dark mode | Moon button (top right) | Whole app turns dark |
| 25 | Phone layout | Make the window narrow, or open on a phone | Bottom navigation |
| 26 | Install as app | Browser menu → *Install TipidLitro* | Opens in its own window |
| 27 | Help and tour | **?** buttons and **Help → Take the tour** | Explanations and the guided tour |
| 28 | Integration Monitor | Account menu → **Integration Monitor** | KPIs, integrations, jobs, usage, users, tools, system |
| 29 | Run a job | **Data & jobs → Run now** on *Fuel news* | Job turns green with a count |
| 30 | Database info | **System** tab | "MySQL", database size, rows per table |

---

## Part 4 — Features

**Trip Planner**
- Place search, My location or map clicks; draggable pins; up to 8 stops; up to 3 route alternatives (recommended, fastest, cheapest).
- 32 Philippine vehicle presets (cars, motorcycles, SUVs, vans, trucks, tricycles, jeepneys and EVs), garage vehicles, or any custom km/L or km/kWh.
- Price from the starting city's DOE common price, any past DOE week, or your own ₱/L.
- Transparent fuel model: traffic, climbs, descents, wind, rain, aircon, passengers and cargo, driving style, EV regenerative braking.
- Tolls, parking, round trip, split per person, monthly commute, rider/driver earnings, CO₂.
- MMDA number coding check, motorcycle expressway warning, ferry legs, stale-price warnings.
- Vehicle comparison, budget range ring, trip cost over the years.
- Open in Google Maps, Waze, Apple Maps or OpenStreetMap; GPX download; share link; save; print.

**Fuel Prices**
- Every DOE week since 2017 for NCR, North Luzon, South Luzon, Visayas and Mindanao.
- Compare any two weeks; history chart (6M to All); per-city view; CSV download.
- NCR by city and by brand; weekly adjustments with source PDFs; Check DOE now.

**Price Watch:** next Tuesday's adjustment estimate per product with a range, confidence level, fill-up advice, the market drivers behind it, a news pressure gauge and model accuracy.

**Stations:** about 1,500 stations from OpenStreetMap in Metro Manila, Cebu and Davao (others looked up live), nearest first, priced with DOE brand ranges or community reports, best value including the detour, community price reports.

**News:** Google News, Inquirer, Philstar, GMA, Rappler and GDELT headlines, deduplicated, tagged by topic and price direction, with freshness and failure notices.

**My Garage (signed in):** vehicles, fuel log with real km/L, monthly budget, saved trips, price alerts and in-app notifications.

**Assistant "Litro":** English, Filipino and Taglish questions about trip costs, budgets, current and past prices, forecasts and vehicle comparisons. Numbers always come from the database.

**Integration Monitor (admin):** health of every outside service, scheduled jobs with Run now, DOE document list with Re-import, history import, anonymous usage stats, user roles, report moderation, manual price entry, CSV import, cache clearing, system and database info.

**Everywhere:** dark mode, phone layout, installable PWA with offline last-known prices, help buttons, tap-to-explain tips, guided tour, Android and iOS app.

---

## Part 5 — APIs

### Outside services TipidLitro integrates

| Service | Used for | Kind | Key needed? |
|---|---|---|---|
| **DOE website** (doe.gov.ph) | Weekly pump prices and adjustment notices | Web pages + PDFs (scraped and parsed) | No |
| **OSRM** (project-osrm.org, fallback openstreetmap.de) | Routes, distance, travel time | REST | No |
| **Photon** (komoot) | Place search (autocomplete) | REST | No |
| **Nominatim** (OpenStreetMap) | Reverse geocoding: which city a point is in | REST | No |
| **Open-Meteo** | Weather along the route, and elevation | REST | No |
| **Overpass** (OpenStreetMap) | Fuel stations | REST (Overpass QL) | No |
| **FRED** / **EIA** | Brent crude oil price | CSV / REST | Optional |
| **Frankfurter** | USD → PHP exchange rate | REST | No |
| **Google News RSS** + outlet RSS feeds | Fuel news | RSS / XML | No |
| **GDELT** | Global news | REST | No |
| **GNews**, **NewsData.io** | Extra news | REST | Optional |
| **Google Gemini** | Understanding and phrasing assistant questions | REST | Optional |
| **OpenStreetMap tiles** + **Leaflet** | The map in the browser | Map tiles | No |
| Google Maps, Waze, Apple Maps links | Opening the route in a navigation app | Deep links | No |

All outbound calls go through `server/lib/http.js`: timeouts, retries, polite per-host rate limits and a call log. The Integration Monitor reads that log for response times and error rates.

### TipidLitro's own REST API (all 58 routes)

Base address: `http://localhost:3000/api`. Responses are JSON.

**Public**

| Method | Path | What it does |
|---|---|---|
| GET | `/status` | Health, data freshness, last DOE check |
| GET | `/geocode/search?q=` | Place search |
| GET | `/geocode/reverse?lat=&lng=` | City/region of a point |
| GET | `/vehicles` | The 32 vehicle presets |
| POST | `/trip/estimate` | Routes + liters/kWh + cost (body: `points`, `vehicle`, options) |
| GET | `/range?budget=&preset=&lat=&lng=` | How far a budget goes |
| GET | `/route/quick?from=lat,lng&to=lat,lng` | Quick distance |
| GET | `/prices/summary?region=` | This week's prices for the ticker |
| GET | `/prices/region/:region?week=&compare=` | Any week, compared with another |
| GET | `/prices/weeks?region=` | Every week on file |
| GET | `/prices/history?products=&from=&to=&area=` | Weekly history |
| GET | `/prices/export.csv` | CSV download |
| POST | `/prices/check` | Check the DOE website now (rate-limited) |
| GET | `/prices/adjustments` | Weekly adjustment notices |
| GET | `/prices/lookup?region=&city=&product=&brand=` | One price |
| GET | `/market` | Brent crude and USD/PHP |
| GET | `/forecast` | Next Tuesday's estimate |
| GET | `/news?category=` | Headlines |
| GET | `/stations?lat=&lng=&radius=&product=` | Nearby stations with prices |
| POST | `/stations/:type/:id/report` | Report a station price (signed in) |
| POST | `/chat` | Assistant (up to 800 characters) |

**Accounts:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.

**Signed-in user (`/me`):** vehicles (GET, POST, PUT, DELETE), fuel logs (GET, POST, DELETE), `GET /me/stats`, `PUT /me/settings`, alerts (GET, POST, DELETE), notifications (`GET`, `POST /read`), saved trips (GET, POST, DELETE).

**Admin (`/admin`):** `monitor`, `stats`, `users` and `users/:id/role`, `reports` (GET, DELETE), `log`, `jobs` and `jobs/:name/run`, `history` and `history/import`, `documents` and `documents/:id/retry`, `prices` (manual entry), `prices/csv`, `cache/clear`.

Quick test in PowerShell while the server runs:

```powershell
Invoke-RestMethod http://localhost:3000/api/status
```
```powershell
Invoke-RestMethod "http://localhost:3000/api/prices/summary?region=NCR"
```

---

## Part 6 — Database

**21 tables** in MySQL database `tipidlitro`:

| Group | Tables |
|---|---|
| Accounts | `users`, `sessions` |
| Garage | `vehicle_presets`, `user_vehicles`, `fuel_logs`, `saved_trips`, `price_alerts`, `notifications` |
| Prices | `fuel_prices`, `price_adjustments`, `doe_documents`, `forecasts`, `market_series` |
| Places | `stations`, `community_prices` |
| News | `news_articles` |
| Operations | `api_cache`, `integration_log`, `job_runs`, `trip_logs`, `chat_logs` |

**10 foreign keys.** Deleting a user deletes their sessions, vehicles, fuel logs, saved trips, price reports, alerts and notifications (`ON DELETE CASCADE`). Anonymous trip and chat statistics are kept with the user link set to NULL (`ON DELETE SET NULL`). Deleting a vehicle keeps its fuel logs with the vehicle link set to NULL.

**Money columns** use exact `DECIMAL`: pump prices `DECIMAL(10,2)`, totals `DECIMAL(12,2)`, forecasts `DECIMAL(10,3)`.

**Indexes** on every lookup path: price week, region and product; users' sessions, vehicles, logs and trips; news date and title hash.

**Created and upgraded automatically** at startup (`server/db/schema.js` and `server/db/index.js`), including the database itself on MySQL.

---

## Part 7 — Q&A for the defense

### About the system

**1. What problem does TipidLitro solve?**
Filipino drivers and riders don't know what a trip will cost before they leave. DOE publishes prices only as weekly PDFs, and fuel use depends on the route, traffic and vehicle. TipidLitro puts official prices, routing, weather, elevation and the vehicle together and gives one peso amount, with every assumption shown.

**2. How does it connect to SDG 11 (Sustainable Cities and Communities)?**
Target 11.2 is about safe, affordable and sustainable transport. TipidLitro helps people plan cheaper trips, compare gasoline, diesel and electric vehicles on the same route, see CO₂ per trip, and budget their fuel. Better-informed trips mean less wasted fuel and money.

**3. Who are the users?**
Private car and motorcycle owners, ride-hailing and delivery riders (rider/driver earnings mode), families planning out-of-town trips, and anyone tracking fuel prices. Admins operate the system through the Integration Monitor.

**4. What makes this an *integrated* system?**
It combines more than ten outside systems (DOE, OSRM, Photon, Nominatim, Open-Meteo, Overpass, FRED/EIA, Frankfurter, news feeds, Gemini) through one middleware layer into one database. The website and the mobile app then use one REST API on top of it.

### Architecture and integration

**5. Describe the architecture.**
Three layers:
1. **Integration layer:** one adapter per outside system in `server/integrations/`.
2. **Middleware:** Node.js and Express, with shared HTTP handling (timeouts, retries, per-host rate limits, logging), a cache, scheduled jobs and business services (trip model, prices, forecast, assistant).
3. **Data and presentation:** a single MySQL (or SQLite) database, a REST API, and two clients, the web PWA and the Expo mobile app.

**6. DOE has no API. How do you get the prices?**
The server reads DOE's listing pages, downloads each weekly PDF, and reads the text with its x/y positions using pdf.js. From those positions it rebuilds the tables. It handles four different layouts since 2017, including a sideways 2018 layout. Every document and its result is recorded in `doe_documents`.

**7. How fresh is the data?**
- **NCR prices and adjustment notices:** checked every hour.
- **Regional reports:** checked every 12 hours.
- **Brent crude and the peso rate:** every 6 hours.
- **News:** every hour.
- **Stations:** every week.

Anyone can press **Check DOE now**. Reports already imported are skipped, so each check is cheap.

**8. What happens when an outside service is down?**
- Requests have timeouts and retries.
- Routing falls back to a second OSRM server.
- Results are cached, and stations fall back to the stored list.
- Users get a clear message (for example, "the route service is busy, try again in a minute").
- A job that reads nothing is recorded as **failed**, not success.
- The Integration Monitor shows each service's error rate and last error.

**9. What happens if DOE changes its PDF format?**
The document is marked *unreadable* in the Integration Monitor. An admin can **Re-import** it after a parser fix, or type that week's prices in by hand (**Tools → Manual entry** or **CSV import**).

**10. Why Node.js and Express?**
One language (JavaScript) for the server, the website and the React Native app. Good libraries exist for PDFs, XML/RSS and MySQL, and the non-blocking I/O suits an app that waits on many outside services.

**11. Why OpenStreetMap services instead of the Google Maps API?**
They're free and need no billing account. TipidLitro still opens the finished route in Google Maps, Waze or Apple Maps through deep links, so users keep their favorite navigation app.

### Database

**12. Why both MySQL and SQLite?**
The proposal specifies MySQL, used through XAMPP with phpMyAdmin. SQLite needs zero setup, which helps with demos and groupmates' computers. One adapter hides the differences, and the setting `DB_CLIENT` picks the engine. Both get the same tables, foreign keys and data rules.

**13. Explain the relationships.**
`users` is the parent of `sessions`, `user_vehicles`, `fuel_logs`, `saved_trips`, `community_prices`, `price_alerts` and `notifications`, all with `ON DELETE CASCADE`. `fuel_logs.vehicle_id` references `user_vehicles` with `SET NULL`, and `trip_logs` and `chat_logs` reference users with `SET NULL` so anonymous statistics survive.

**14. Why `DECIMAL` for prices?**
Floating-point numbers can't store values like 67.10 exactly, so sums drift by fractions of a centavo. `DECIMAL(10,2)` stores pesos and centavos exactly.

**15. How is the database created?**
Automatically at startup. The server creates the database (on MySQL), the tables, indexes and foreign keys, and adds new columns when the code adds them. It also cleans up orphan rows before adding a foreign key.

### The calculations

**16. How is the trip cost computed?**
1. OSRM returns the route distance and time.
2. The vehicle's city and highway km/L are blended by the route's average speed.
3. Factors adjust that: traffic (from Manila rush hours or chosen manually), headwind or tailwind, rain, aircon, passengers and cargo (70 kg per extra person), and driving style.
4. Climbing adds the energy to lift the vehicle (mass × g × height, divided by the fuel's energy and engine efficiency). Descents give a little back; EVs get more back through regenerative braking.
5. Liters (or kWh) are multiplied by the DOE common price for the starting city that week, then tolls, parking and other costs are added.

**17. How accurate is it?**
It's an estimate, and every factor is shown under **Why this estimate**. Users can enter their own km/L, or log real fill-ups in My Garage to get their measured km/L. DOE prices are weekly monitoring results, so a particular station may differ a little.

**18. How does the forecast work?**
Philippine oil companies adjust prices every Tuesday based on the previous week's MOPS (Mean of Platts Singapore), which is paid data. TipidLitro uses a free stand-in instead:
1. Brent crude × USD/PHP, converted to pesos per liter.
2. Compare the latest week's average with the week before.
3. Calibrate against the actual DOE adjustments stored in the database.

It shows a range and a confidence level, and Price Watch tracks predicted against actual. It is indicative only.

**19. How are regional prices found?**
From DOE field-office reports for North Luzon, South Luzon, Visayas and Mindanao. They're labelled as estimates because those reports vary in format and coverage.

**20. How does the number coding check work?**
It follows the MMDA scheme: plates ending 1–2 on Monday, 3–4 Tuesday, 5–6 Wednesday, 7–8 Thursday and 9–0 Friday, from 7–10 AM and 5–8 PM, for private four-wheelers on Metro Manila roads. Holidays and LGU exceptions vary, so it's shown as a warning.

### Assistant

**21. Does the AI make up prices?**
No. Every number comes from the database or the trip model. Gemini (if a key is set) only understands the question and phrases the answer. Without a key, a rule-based parser handles the same question types in English and Taglish.

**22. What can the assistant answer?**
Trip costs ("Magkano from Cubao to Tagaytay by Vios?"), budgets ("₱300 sa Click, gaano kalayo?"), current and past prices ("diesel noong June 2022"), next week's forecast, and vehicle comparisons. It refuses future dates and messages over 800 characters.

### Security and privacy

**23. How are passwords stored?**
Hashed with **scrypt** and a random salt; the plain password is never stored. Sessions use random tokens in **HTTP-only, SameSite** cookies on the web, and secure phone storage (Keychain/Keystore) in the app.

**24. How is the system protected?**
- **Rate limits:** sign-in 20 per 10 minutes, chat 20 per minute, trips 30 per minute, DOE checks 5 per 10 minutes, with a "try again in N minutes" message.
- **Database safety:** parameterized SQL queries.
- **Input checks:** every API checks its input.
- **Web protections:** security headers (Content-Security-Policy, X-Frame-Options, nosniff).
- **News links:** only plain `http(s)` links are accepted.
- **Admin pages:** behind a role check, and the system always keeps at least one admin.

**25. What personal data is kept?**
Account details and what users save themselves (vehicles, logs, trips, alerts). Usage statistics are anonymous and store no locations or place names. API keys are never shown, even to admins.

### Testing and quality

**26. How did you test it?**
- **QA:** the team logged 17 defects (DEF-001 to DEF-017) in the QA sheet, and all were fixed and retested.
- **End-to-end:** a test calls every one of the 58 API routes on the running server with MySQL, including error cases such as bad input, signed-out access, missing items and the last-admin rule (72 of 72 checks pass).
- **Other checks:** the mobile app passes `expo lint`, and the pages were checked in the browser.

**27. Give an example of a bug you fixed.**
Re-importing a DOE document from the Integration Monitor stopped the whole server. The route called a job name that no longer existed, and the error happened in a background task nobody caught. The fix:
- choose the right job for the document type and age;
- return 404 for missing documents;
- start background jobs through a helper that logs errors instead of crashing.

### Limitations and future work

**28. What are the limitations?**
- DOE prices are weekly, not live.
- About 30 old scanned PDFs can't be read without OCR.
- The forecast uses Brent instead of MOPS.
- Toll fees are entered by the user.
- Free public services (OSRM, Overpass, GDELT) sometimes rate-limit or go down.
- EV costs use a typical residential electricity rate.

**29. What would you add next?**
- OCR for the scanned PDFs
- automatic toll tables (NLEX, SLEX, SKYWAY, CAVITEX)
- push notifications for alerts on the phone
- station prices from more community reports
- a published Android app
- hosting on a VPS with a domain and HTTPS

**30. How would you deploy it for real users?**
On a small VPS:
- Node.js managed by pm2, and MySQL;
- nginx in front, with a free Let's Encrypt HTTPS certificate;
- `COOKIE_SECURE=true` in `.env`.

The mobile app is then built with the server's HTTPS address. The README's *Hosting* section has the exact commands.

---

## Part 8 — Problems and fixes

| Problem | Fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:3306` | MySQL isn't running. Start it in the XAMPP Control Panel. |
| `Access denied for user 'root'` | Put your MySQL password after `MYSQL_PASSWORD=` in `.env`. |
| XAMPP says port 3306 is in use | Another MySQL is running. Close it, or change `MYSQL_PORT` and XAMPP's `my.ini` to another port. |
| Terminal still says `Database: SQLite` | `.env` is missing or `DB_CLIENT` isn't `mysql`. The file must be named exactly `.env`, in the project folder. |
| `node:sqlite` error | Node is too old. Install Node 22.13 or newer. |
| Port 3000 in use | Close the other server, or set `PORT=3001` in `.env` and open http://localhost:3001. |
| DOE jobs fail with "DOE unreachable … fetch failed" | Your network can't reach doe.gov.ph right now. Open https://doe.gov.ph in a browser. If it doesn't load, try later or another network (for example a phone hotspot). Prices already saved still work. |
| No account is admin | Sign up first on a fresh database, or run `npm run make-admin -- your@email.com`. |
| Directions: "route service is busy" | The free OSRM servers are busy. Wait a minute and try again. |
| Old styling after updating | Hard-refresh once with **Ctrl + F5**. |
| Phone can't reach the server | Same Wi-Fi, allow Node.js in Windows Firewall (Private networks), and see [mobile/README.md](../mobile/README.md). |
