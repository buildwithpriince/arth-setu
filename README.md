# ArthSetu

A rural business feasibility and financial roadmap application for first-time entrepreneurs in the Vadodara district, in English (`en`), Gujarati (`gu`), and Hindi (`hi`).

**Code calculates. AI explains. Every number shows its source.**

ArthSetu helps aspiring shop owners check local competition and nearby landmarks, estimate a realistic loan and daily sales target, compare government schemes, and generate a shareable, print-ready business report—without relying on an LLM for math.

## Table of Contents
- [The Problem & Target Audience](#the-problem--target-audience)
- [Our Approach (Deterministic-First Architecture)](#our-approach-deterministic-first-architecture)
- [Architecture & Data Flows](#architecture--data-flows)
- [Features & How They Work](#features--how-they-work)
- [User Journey](#user-journey)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Database Schema Overview](#database-schema-overview)
- [Local Setup & Environment Variables](#local-setup--environment-variables)
- [Data Pipeline & Import Scripts](#data-pipeline--import-scripts)
- [Testing, Linting & Verification](#testing-linting--verification)
- [Troubleshooting](#troubleshooting)
- [Documentation & Data Credits](#documentation--data-credits)
- [Limits](#limits)

---

## The Problem & Target Audience

### The Problem
Government schemes lend first-time rural entrepreneurs up to 90% of a business's starting cost, yet many still struggle after opening. Before taking a loan, they often have to guess local demand and nearby competition, navigate confusing scheme rules, and commit to repayments without knowing the daily sales needed to pay the loan back.

### Target Audience
- First-time small business owners and aspiring rural entrepreneurs in the Vadodara district (including users on basic Android phones who prefer Gujarati or Hindi, as well as English).
- Mentors and advisors helping them compare loan options and plan a realistic shop or service business.

---

## Our Approach (Deterministic-First Architecture)

1. **Deterministic calculations first**: Village/distance lookups (`lib/geo/`), shop and demand-anchor counts, loan repayment schedules (`lib/finance/`), and government scheme rules (`lib/schemes/`) run strictly in server-side JavaScript—never guessed by an LLM.
2. **Traceable sources for every number**: Each figure links to its dataset or formula (Overture Maps Places stored in Supabase, DataMeet and WorldPop village data, or deterministic finance and scheme rules).
3. **Guarded AI explanations & checked fallbacks**: Google Gemini (`lib/advice/gemini.js`) is used only to explain calculated facts, answer "what if" questions around our code's math, or extract structured planner inputs from voice transcripts. Outputs are validated with Zod schemas and checks (`lib/advice/check.js`, `lib/chat/shape.js`), with blank-filling (`fillBlanks`) for calculated numbers. Whenever Gemini is unconfigured, times out, or fails a check, deterministic fallback replies (`lib/advice/ready-made.js`, `lib/chat/ready-made.js`) are returned.
4. **Honest data separation**: User-entered shop counts (`"Shops you told us about"`) are visually separated from mapped POI counts. Empty map results display `"No shops on the map"` rather than `"no shops"`.

---

## Architecture & Data Flows

### 1. System Architecture
Deterministic server code computes all numbers, Supabase holds all data, and Gemini is isolated behind validation checks with ready-made fallbacks.

```mermaid
flowchart LR
  subgraph Client["Browser Client"]
    UI["Next.js UI (en, gu, hi)"]
    Map["Leaflet Map + OSM Tiles"]
    Speech["Web Speech API"]
  end

  subgraph API["Next.js App Router API"]
    GeoAPI["/api/villages & /api/shops"]
    FinAPI["/api/finance/plan & /compare"]
    RepAPI["/api/report & /api/report/[id]"]
    AIAPI["/api/chat & /api/voice/extract"]
  end

  subgraph Core["Server Logic (lib/)"]
    GeoLib["lib/geo/ (Haversine, DBSCAN, Classify)"]
    FinLib["lib/finance/ & lib/schemes/"]
    AILib["lib/advice/ & lib/chat/ (Zod + Checks)"]
    Fallback["ready-made.js Fallbacks"]
  end

  subgraph Data["External & Storage"]
    DB["Supabase (villages, shops, region_geo_cache, reports)"]
    CSV["Local Fallback (villages_vadodara.csv)"]
    Gemini["Google Gemini (Optional)"]
    Redis["Upstash Redis (Optional)"]
  end

  UI --> GeoAPI
  UI --> FinAPI
  UI --> RepAPI
  UI --> AIAPI
  Map <--> UI
  Speech --> AIAPI

  GeoAPI --> GeoLib
  GeoLib --> DB
  GeoLib -. "CSV fallback" .-> CSV
  GeoLib -. "Optional cache" .-> Redis

  FinAPI --> FinLib

  RepAPI --> FinLib
  RepAPI --> GeoLib
  RepAPI --> AILib
  RepAPI --> DB

  AIAPI --> AILib
  AILib -->|"Explain / Extract"| Gemini
  AILib -. "On error / fail" .-> Fallback
```

### 2. Location, Shop Analysis & Report Flow
End-to-end GPS-to-PDF lifecycle: `/api/shops` is Supabase-only (no live Overpass calls), and coarse GPS triggers a manual-pick warning.

```mermaid
sequenceDiagram
  actor User
  participant UI as VillageStep / AreaReport
  participant GPS as Browser Geolocation
  participant Villages as GET /api/villages
  participant Shops as GET /api/shops
  participant Report as POST /api/report
  participant DB as Supabase
  participant AI as Gemini + Checks

  User->>UI: Click "Use my location"
  UI->>GPS: getCurrentPosition(highAccuracy, maxAge=0)
  GPS-->>UI: lat, lon, accuracy

  alt accuracy > 3000m
    UI-->>User: Show location_coarse warning (pick manually)
  else accuracy <= 3000m
    UI->>Villages: Request nearest villages (lat, lon)
    Villages->>DB: Bbox query (fallback: CSV / Photon)
    Villages-->>UI: Sorted villages (distance_km)
  end

  UI->>Shops: Request POIs (lat, lon, category)
  Shops->>DB: Check region_geo_cache (<= 3 km)

  alt cache miss
    Shops->>DB: Query shops (Overture POIs, 10 km bbox)
  end

  Shops-->>UI: 5 km / 10 km counts, anchors, clusters (or supabase_empty)

  UI->>Report: Submit planner answers & language
  Report->>AI: Explain calculated facts
  alt Gemini unavailable or check fails
    AI-->>Report: Fallback to ready-made.js
  else valid AI explanation
    AI-->>Report: Checked explanation
  end
  Report->>DB: Save report (reports table)
  Report-->>UI: Shareable report ID & full report
  User->>UI: Export PDF (window.print())
```

### 3. Offline Overture Data Pipeline
This pipeline runs offline before deployment; `/api/shops` reads only the resulting Supabase tables.

```mermaid
flowchart TD
  S3["Overture Maps Places (S3 Release)"] --> Extract["scripts/extract-overture-places.py (DuckDB)"]
  Extract --> Filter["scripts/filter-overture.py (Business & Anchor Categories)"]
  Filter --> FilteredCSV["overture_gujarat_filtered.csv"]
  FilteredCSV --> Import["scripts/import-overture-to-supabase.mjs (Batched Upsert)"]
  Import --> ShopsTbl["Supabase: shops table"]

  subgraph Optional["Optional Cache Seeding"]
    Seed["npm run seed:geo (scripts/seed-demo-geo.mjs)"] --> Overpass["Overpass API (2-fail circuit breaker)"]
    Overpass -. "Fallback" .-> Photon["Photon API"]
    Seed --> CacheTbl["Supabase: region_geo_cache table"]
  end

  ShopsTbl --> Read["GET /api/shops (Read-Only)"]
  CacheTbl --> Read
```

---

## Features & How They Work

### 1. Village Lookup & High-Accuracy GPS Location
- **Input**: Village name search query (`q`) or browser geolocation (`lat`, `lon`, `accuracy`).
- **Processing**: `components/start/VillageStep.jsx` calls `navigator.geolocation.getCurrentPosition` with `{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }` and clears any stale saved village before running. `GET /api/villages` queries Supabase `villages` with a `lat`/`lon` bounding-box filter before `.limit(2000)` (or falls back to `data/villages_vadodara.csv`) and sorts matches by ascending Haversine distance (`lib/geo/haversine.js`). Name searches fall back to Photon (`photon.komoot.io/api/`) or Nominatim if local matches are sparse.
- **Output**: Matching villages with `village_code`, coordinates, and `distance_km`.
- **Fallback / Edge Cases**: If browser accuracy is coarser than `3000` m (common on desktop Wi-Fi/ISP geolocation), the UI warns with `location_coarse` and asks the user to pick manually instead of locking onto a coarse point. Denied/failed GPS shows inline errors (`location_denied`, `location_failed`, `location_far`) and never substitutes a fake village.

### 2. Nearby Shop & Demand-Anchor Analysis
- **Input**: `village_code` or coordinates (`lat`, `lon`), business `category`, and optional user-entered count of similar shops.
- **Processing**: `GET /api/shops` is **Supabase-only** (no live Overpass calls). It first checks `region_geo_cache` (exact `geo_hash`, then nearest non-empty row for the same `category` within `lat ± 0.03`, `lon ± 0.03`, Haversine `<= 3 km`). If missed, it queries `shops` (Overture Maps Places & Foursquare data) within `lat ± 0.09`, `lon ± 0.10` for competitor categories (`retail`, `dairy`, `textiles`, `mill`, `repair`) and demand anchors (`anchor_school`, `anchor_health`, `anchor_market`, plus legacy tags). It deduplicates POIs, partitions by `5 km` and `10 km` Haversine radius, runs pure-JS DBSCAN clustering (`lib/geo/dbscan.js`, `clusterRadiusKm = 1.2`, `minSamples = 2`), classifies coverage (`lib/geo/classify.js`), and attaches `people_5km`, `people_10km`, and `people_year` from `villages`.
- **Output**: `competitors_5km`, `competitors_10km`, `demand_anchors_10km`, `clusters`, `osm_coverage_level`, population fields, and `data_source` (`cached_fresh`, `supabase_primary`, `supabase_fallback`, or `supabase_empty`).
- **Fallback / Edge Cases**: If no rows exist in Supabase, returns empty arrays with `data_source: "supabase_empty"` and displays `"No shops on the map"`. `AreaReport.jsx` shows a loading state while fetching instead of flashing `0`. `VillageMap.jsx` fits the Leaflet map bounds to the active `5 km` or `10 km` ring (guarded for React Strict Mode).

### 3. Financial Roadmap & Loan Planner
- **Input**: `margin` (savings in whole rupees, `1,000`–`1,00,00,000`), `category` (6 supported businesses), optional `profit_per_100` (`> 0` to `100`) and `monthly_fixed_cost` (`>= 0`, provided together or neither), optional `expected_monthly_sales` (`>= 0`), and `interest_only_mode` (`pay` or `capitalise`, default `pay`).
- **Processing**: `POST /api/finance/plan` validates with `planInput` (`lib/finance/input.js`, Zod) and runs `buildPlan()` (`lib/finance/index.js`). Project cost is `10 × savings` (10% own money, 90% loan), capped by the matching scheme limit (`lib/finance/schemes.js`). Annual interest rates are stored as whole numbers in basis points (`650` = `6.5%`, `800` = `8.0%`).
- **Output**: Selected scheme, loan amount, quarterly repayment schedule (`lib/finance/schedule.js`), and monthly/daily sales needed to repay (`lib/finance/sales.js`).
- **Fallback / Edge Cases**: Invalid JSON or out-of-range fields return HTTP `400` with a plain-language message.

### 4. Government Scheme Comparison
- **Input**: Project cost, own money (`margin`), and bank interest rate (default `12%`, `lib/schemes/rules.js`).
- **Processing**: `POST /api/finance/compare` validates with `compareInput` (`lib/schemes/input.js`) and executes `compareSchemes()` (`lib/schemes/compare.js`) using deterministic rules.
- **Output**: Side-by-side comparison of the configured schemes:

| Scheme | Max Project Cost | Max Loan | Own Money | Gov. Help / Subsidy | Interest (p.a.) | Repayment Term (Interest-Only Included) |
| --- | --- | --- | --- | --- | --- | --- |
| **Micro Finance Scheme** | ₹1,40,000 | ₹1,25,000 | 10% | — | 6.5% (`650`) | 3 yrs / 12 quarters (1 qtr) |
| **Term Loan Scheme** | ₹50,00,000 | ₹45,00,000 | 10% | — | 8.0% (`800`) | 7 yrs / 28 quarters (2 qtrs) |
| **PM Mudra Loan** | — | ₹10,00,000 | 20% (0% up to ₹50,000) | — | Bank rate | 5 yrs / 20 qtrs (2 qtrs); 7 yrs / 28 qtrs (4 qtrs) above ₹5,00,000 |
| **PMEGP** | ₹20,00,000 (sell) / ₹50,00,000 (make) | — | 10% (5% special) | 25% (35% special) | Bank rate | 7 yrs / 28 quarters (2 qtrs) |

### 5. AI Chat Helper & "What If" Questions
- **Input**: User question, current report facts, language, and optional conversation history.
- **Processing**: `POST /api/chat` delegates to `answerChat()` (`lib/chat/index.js`) with injected dependencies (`askGemini`, `buildFacts`, `checkText`, `fillBlanks`, `compareSchemes`). "What if" numeric changes are detected and recalculated in code (`lib/chat/what-if.js`).
- **Output**: Checked reply grounded in calculated figures.
- **Fallback / Edge Cases**: If Gemini is unconfigured, errors, or fails validation checks, `lib/chat/ready-made.js` supplies a deterministic reply.

### 6. Voice Input & Transcript Extraction
- **Input**: Spoken audio via browser `SpeechRecognition` / `webkitSpeechRecognition` (`components/start/speech.js`), producing a text transcript (`1`–`500` chars) and language (`en`, `hi`, `gu`).
- **Processing**: `POST /api/voice/extract` validates input with Zod and calls `extractVoiceInputs()` (`lib/advice/voice.js`).
- **Output**: Structured planner input fields extracted from the transcript.
- **Fallback / Edge Cases**: Invalid payloads return HTTP `400`; extraction failures return HTTP `500` with a clear error message.

### 7. Multilingual UI (`en`, `gu`, `hi`)
- **Input**: Selected language (`en`, `gu`, or `hi`).
- **Processing**: Translations live under `messages/{en,gu,hi}/{advice,chat,screens}.json` and are loaded via `components/language/`.
- **Output**: Localized UI labels, area report text, scheme details, advice, and chat fallbacks.

### 8. Full Report Generation, Shareable Links & Print-Ready PDF Export
- **Input**: Complete planner answers, language, and village details.
- **Processing**: `POST /api/report` validates with Zod, combines `buildPlan()`, `compareFor()`, `GET /api/shops`, and `buildReport()` (`lib/advice/`), then persists the report via `saveReport()` (`lib/advice/save.js`) to Supabase `reports`. Saved reports are loaded with `GET /api/report/[id]`. PDF export invokes `window.print()` (`components/extras/SavePdf.jsx`) using `app/print.css`.
- **Output**: Full business report, shareable report ID/link, and print-ready PDF via the browser dialog.

---

## User Journey
1. **Pick a language** (`en`, `gu`, or `hi`) on `/`, or open a one-tap sample on `/examples`.
2. **Choose a village** by searching its name or tapping **"Use my location"** (high-accuracy GPS, with an accuracy warning if the browser returns a coarse network location).
3. **Enter business details**: business category, savings, project cost, and optional sales/cost figures (or speak them via voice input).
4. **Review the Area Report** (`/report/area`): mapped competitors within 5 km and 10 km, demand anchors, population estimates, and the Leaflet radius map—with user-entered shop counts separated from mapped data.
5. **Compare schemes & check repayment** (`/schemes`, `/report`): eligible loan options, quarterly repayment schedules, and the daily sales needed to repay.
6. **Generate, ask, and save** (`/report/full`): view the full report with checked Gemini or ready-made advice, ask follow-up "what if" questions in chat, and save/print a PDF via `window.print()`.

---

## Tech Stack
- **Frontend**: Next.js `16.5.2` (App Router), React `19.3.1`, plain JavaScript & CSS (`app/print.css`, CSS Modules)
- **Backend / API**: Next.js Route Handlers (`app/api/`), `server-only` (`0.0.1`)
- **Database / Cache**: Supabase (`@supabase/supabase-js` `2.120.1`), Upstash Redis (`@upstash/redis` `1.41.1`, optional)
- **AI / Validation**: Google Gemini (`@google/genai` `3.10.0`), Zod (`zod` `4.6.7`)
- **Maps / Data Pipeline**: Leaflet (`leaflet` `1.9.4`, `react-leaflet` `5.0.0`) with OpenStreetMap map tiles; Python + DuckDB scripts for extracting and filtering Overture Maps Places data
- **Testing / Linting**: Vitest (`vitest` `5.1.2`), ESLint (`eslint` `10`, `eslint-config-next` `16.5.2`)

---

## Project Structure
```
app/
  page.js                 Home & guided question flow
  about/                  About page
  examples/               One-tap example scenarios
  schemes/                Scheme comparison page
  report/                 Report summary (/report), area report (/report/area), full report (/report/full)
  api/                    REST route handlers (health, villages, shops, finance, report, chat, voice)
  print.css               Print-to-PDF stylesheet
components/
  start/                  VillageStep, BusinessStep, SavingsStep, LoanSheet, speech.js, useAnswers.js
  area/                   AreaReport, VillageMap (Leaflet), Tips, around.js, tip-lists.js
  payments/               PaymentPicker
  report/                 BudgetSplit, PaymentChart, PaymentTable, ReportFrame, reportForChat.js
  schemes/                Scheme comparison UI and compareFor.js
  chat/                   ChatWindow and chat UI
  extras/                 SavePdf.jsx (window.print())
  language/               Language selector and translation loader
  home/, art/             Landing page components and SVG icons
lib/
  db.js                   Server-only Supabase client
  geo/                    haversine.js, dbscan.js, classify.js, overpass.js
  finance/                index.js, input.js, plan.js, sales.js, schedule.js, schemes.js, budget-examples.js
  schemes/                index.js, input.js, compare.js, rules.js
  advice/                 index.js, gemini.js, facts.js, check.js, prompt.js, ready-made.js, save.js, shape.js, voice.js
  chat/                   index.js, adapter-facts.js, history.js, prompt.js, ready-made.js, shape.js, what-if.js
data/
  villages_vadodara.csv   Derived DataMeet village reference data
  places_vadodara.csv     Towns and city areas reference data
  demo-cases.json         Sample planner scenarios
messages/
  en/, gu/, hi/           advice.json, chat.json, screens.json per language
scripts/
  extract-overture-places.py      DuckDB extraction from Overture Maps S3 release
  filter-overture.py              DuckDB category mapping & filtering
  import-overture-to-supabase.mjs Batched upsert into Supabase shops table
  seed-demo-geo.mjs               Optional demo village geo cache seeder
  add_population.py               Population enrichment helper
  build-memory.mjs                Team memory utility
supabase/
  schema.sql              Core tables & RLS policies
  geo_cache_migration.sql region_geo_cache & village columns migration
  scheme_tables.sql       scheme_configs & alternative_scheme_configs tables + seed rows
contracts/                Shared JSON request/response contract fixtures
docs/                     PRD.md, CONTRACTS.md, WORDS.md, and docs/prd/ specs
```

---

## API Reference

| Endpoint | Method | Key Inputs | Key Outputs | Backing Module |
| --- | --- | --- | --- | --- |
| `/api/health` | `GET` | — | `{ status: "ok" }` | `app/api/health/route.js` |
| `/api/villages` | `GET` | `q` (search) or `lat`, `lon`, `radius_km` (default `15`) | `{ villages: [{ village_code, name, block, district, state, lat, lon, distance_km?, source }] }` | `lib/db.js`, `components/home/villages.js`, `lib/geo/haversine.js` |
| `/api/shops` | `GET` | `lat`, `lon` (or `village_code`), `category`, optional `user_count` | `competitors_5km`, `competitors_10km`, `demand_anchors_10km`, `clusters`, `osm_coverage_level`, `people_5km`, `people_10km`, `people_year`, `data_source` | `lib/db.js`, `lib/geo/` |
| `/api/finance/plan` | `POST` | `margin`, `category`, optional `profit_per_100`, `monthly_fixed_cost`, `expected_monthly_sales`, `interest_only_mode` | Loan summary, quarterly schedule, monthly/daily sales needed | `lib/finance/` |
| `/api/finance/compare` | `POST` | Project cost, own money, bank interest rate | Side-by-side comparison across configured schemes | `lib/schemes/` |
| `/api/report` | `POST` | Full planner inputs, `language`, `village_code`, optional `village_name`/`block_name` | Saved report ID and full report payload | `lib/finance/`, `lib/schemes/`, `app/api/shops/route.js`, `lib/advice/` |
| `/api/report/[id]` | `GET` | Route param `id` (UUID) | Saved report JSON or error status | `lib/advice/save.js` |
| `/api/chat` | `POST` | User message, report facts, language, history | Checked explanation or "what if" reply | `lib/chat/`, `lib/advice/`, `lib/schemes/` |
| `/api/voice/extract` | `POST` | `{ transcript, language }` (`en` \| `hi` \| `gu`) | Extracted planner input fields | `lib/advice/voice.js` |

**Endpoint notes**:
- `/api/villages`: Returns HTTP `400` on invalid `lat`/`lon`. Uses a bounding-box filter in Supabase before `.limit(2000)` and sorts ascending by `distance_km`. Falls back to `data/villages_vadodara.csv` if Supabase returns no rows, then Photon/Nominatim for remote lookup.
- `/api/shops`: **Supabase-only** (never calls Overpass). Selects only `osm_id, name, category, raw_type, lat, lon, confidence, source` from `shops` (never phone numbers or emails). Returns `data_source: "supabase_empty"` with empty arrays when nothing matches.
- `/api/report`: Returns HTTP `400` on invalid inputs and falls back to ready-made advice when Gemini is unavailable or fails checks.
- `/api/chat`: Returns ready-made replies when Gemini fails or rejects credentials (`reason: 'model_request'`).

---

## Database Schema Overview

All tables enable Row Level Security (RLS) with `anon` and `authenticated` revoked—only server-side code using `SUPABASE_SECRET_KEY` (`service_role`) accesses them.

| SQL File | Table | Purpose & Key Columns |
| --- | --- | --- |
| `supabase/schema.sql` | `villages` | Village lookup & population: `village_code` (PK), `name`, `block`, `lat`, `lon`, `people_5km`, `people_10km`, `people_year` (+ `villages_name_idx`) |
| `supabase/schema.sql` | `shops` | Saved POIs & demand anchors: `osm_id` (PK), `category` (`dairy`, `retail`, `textiles`, `mill`, `repair`, `other`), `name`, `lat`, `lon`, `fetched_at` (+ `shops_place_idx`) |
| `supabase/schema.sql` | `area_rates` | Usual profit per ₹100 by category & area type (`near_city` / `rural`), with `source` and `collected_on` |
| `supabase/schema.sql` | `prices` | Reference item price ranges (`low`, `high`) by category with `source` and `source_url` |
| `supabase/schema.sql` | `reports` | Saved reports: `id` (UUID PK), `language` (`en` \| `hi` \| `gu`), `inputs` (jsonb), `result` (jsonb), `created_at` |
| `supabase/geo_cache_migration.sql` | `villages` (alter) | Adds `district`, `state`, and `source` columns |
| `supabase/geo_cache_migration.sql` | `region_geo_cache` | Precomputed geo results: `geo_hash` (PK), `region_label`, `category`, `lat`, `lon`, `competitors_5km`, `competitors_10km`, `demand_anchors_10km`, `clusters`, `osm_coverage_level`, `niche_classification`, `source`, `retrieved_at` |
| `supabase/scheme_tables.sql` | `scheme_configs` | Display reference for `micro_finance` and `term_loan` (calculations use `lib/finance/schemes.js`) |
| `supabase/scheme_tables.sql` | `alternative_scheme_configs` | Display reference for `mudra` and `pmegp` (calculations use `lib/schemes/rules.js`) |

---

## Local Setup & Environment Variables

### Prerequisites
- Node.js and npm
- Python with `duckdb` (only needed if running `scripts/extract-overture-places.py` or `scripts/filter-overture.py`)

### Setup Commands
```powershell
npm install
Copy-Item .env.example .env.local   # PowerShell (macOS/Linux: cp .env.example .env.local)
# Fill in .env.local with your own keys. Never commit .env.local.
npm run dev
```
Open `http://localhost:3000`.

### Environment Variables (from `.env.example`)
None of these may start with `NEXT_PUBLIC_`, so secrets stay strictly on the server.

| Variable | Required | Purpose | Fallback / Default |
| --- | --- | --- | --- |
| `SUPABASE_URL` | Yes | Supabase project URL | Required for DB reads/writes |
| `SUPABASE_SECRET_KEY` | Yes | Supabase secret key (`sb_secret_...`) | Required for server-side DB access |
| `GEMINI_API_KEY` | Optional | Google Gemini API key | Falls back to ready-made advice/chat replies |
| `GEMINI_MODEL` | Optional | Exact Gemini Flash model name | Required only when using live Gemini |
| `OVERPASS_URL` | Optional | Overpass endpoint (default in `.env.example`: `https://overpass-api.de/api/interpreter`) | Used only by optional data scripts; `/api/shops` is Supabase-only |
| `OVERPASS_USER_AGENT` | Optional | App identifier sent to Overpass/Photon/Nominatim | Falls back to built-in user agent |
| `UPSTASH_REDIS_REST_URL` | Optional | Upstash Redis REST URL | App runs without Redis when empty |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Upstash Redis REST token | App runs without Redis when empty |

---

## Data Pipeline & Import Scripts

See [3. Offline Overture Data Pipeline](#3-offline-overture-data-pipeline) for a visual overview of this offline flow.

1. **Apply SQL schemas** in the Supabase SQL Editor in order:
   - `supabase/schema.sql`
   - `supabase/geo_cache_migration.sql`
   - `supabase/scheme_tables.sql`
2. **Extract, filter, and import Overture Maps Places data**:
```powershell
# 1. Extract Overture Maps Places release with DuckDB (--area: vadodara or gujarat)
python scripts/extract-overture-places.py --area gujarat

# 2. Filter extracted places into ArthSetu business and anchor categories
python scripts/filter-overture.py

# 3. Batch-upsert filtered CSV into Supabase shops (reads SUPABASE_URL & SUPABASE_SECRET_KEY)
node scripts/import-overture-to-supabase.mjs overture_gujarat_filtered.csv

# 4. Optional: seed demo village region_geo_cache rows
# Flags: --village=<name>, --photon-only, --force
npm run seed:geo
```

> **Note**: `scripts/seed-demo-geo.mjs` includes a 2-failure Overpass circuit breaker and automatically falls back to Photon when public Overpass mirrors fail. It skips non-empty cached rows unless `--force` is passed.

---

## Testing, Linting & Verification

```powershell
npm test        # Vitest suite (unit tests across finance, schemes, geo, chat, advice, API routes)
npm run lint    # ESLint checks
npm run build   # Next.js production build verification
```

- **Test coverage**: Covers `lib/finance/`, `lib/schemes/`, `lib/geo/` (`haversine`, `dbscan`, `classify`), `lib/advice/`, `lib/chat/`, `components/` (`start`, `area`, `report`, `schemes`, `language`), and API routes (`app/api/shops/route.test.js`, `app/api/villages/route.test.js`, `app/api/chat/route.test.js`).
- **Skipped live tests**: `lib/chat/prompt-cases.live.test.js` (23 tests) is skipped when running offline / without live API keys.

### Quick Manual Smoke-Test Checklist
- `GET /api/health` → `{ "status": "ok" }`
- `GET /api/villages?lat=22.311&lon=73.173&radius_km=15` → sorted nearest villages ascending by `distance_km`
- `GET /api/shops?lat=22.369&lon=73.128&category=retail` → returns Supabase data (or `supabase_empty` if unseeded) with zero Overpass calls

---

## Troubleshooting

- **Missing `SUPABASE_URL` / `SUPABASE_SECRET_KEY`**: Ensure `.env.local` exists (copied from `.env.example`) and uses the `sb_secret_...` key, not a publishable key.
- **Empty map results (`"No shops on the map"`)**: Confirm `shops` or `region_geo_cache` has been populated for your area via `scripts/import-overture-to-supabase.mjs` or `npm run seed:geo`.
- **Coarse GPS / wrong village on desktop**: Desktop Wi-Fi/ISP geolocation often has accuracy `> 3000` m. The UI detects this and shows `location_coarse`—type or pick your village manually instead.
- **AI replies look generic**: When `GEMINI_API_KEY` or `GEMINI_MODEL` is unset, invalid, or rate-limited, ArthSetu intentionally serves checked ready-made replies (`lib/advice/ready-made.js`, `lib/chat/ready-made.js`).
- **Leaflet map doesn't frame the ring on load**: `VillageMap.jsx` fits bounds to the active `5 km` or `10 km` circle inside a guarded `useEffect` (`map._loaded && map.getContainer()?.isConnected`) to avoid React Strict Mode errors.

---

## Documentation & Data Credits

- **Docs**: [`docs/PRD.md`](docs/PRD.md) (product spec), [`docs/CONTRACTS.md`](docs/CONTRACTS.md) (data contracts), [`docs/WORDS.md`](docs/WORDS.md) (plain-language rules), and [`AGENTS.md`](AGENTS.md) (contributor/agent rules).

### Data Credits
- Village coordinates: [indian_village_boundaries by gggodhwani](https://github.com/gggodhwani/indian_village_boundaries), CC0
- Village codes and names: [DataMeet](https://github.com/datameet/indian_village_boundaries), Open Database License (ODbL). `data/villages_vadodara.csv` is derived from it and shared under the same licence
- People nearby: [WorldPop](https://www.worldpop.org) R2025A, University of Southampton, CC BY 4.0, DOI 10.5258/SOTON/WP00840
- Towns and city areas in `data/places_vadodara.csv`: © OpenStreetMap contributors, ODbL, and [Wikidata](https://www.wikidata.org), CC0
- Shops and nearby landmarks (POIs): [Overture Maps Foundation](https://overturemaps.org) Places dataset (with Open Source Places contributions from [Foursquare](https://opensource.foursquare.com)), plus © OpenStreetMap contributors, ODbL (map tiles)

## Limits
Results are planning estimates, not loan approvals. The app covers Vadodara district as drawn in 2011. Population counts are modelled estimates, and mapped shop/POI coverage is incomplete.
