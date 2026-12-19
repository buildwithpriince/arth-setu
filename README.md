# ArthSetu

A rural business feasibility and financial roadmap application for first-time entrepreneurs in the Vadodara district, in English (`en`), Gujarati (`gu`), and Hindi (`hi`).

**Code calculates. AI explains. Every number shows its source.**

## The Problem
Government schemes lend first-time rural entrepreneurs up to 90% of a business's starting cost, yet many still struggle after opening. Before taking a loan, they often have to guess local demand and nearby competition, navigate confusing scheme rules, and commit to repayments without knowing the daily sales needed to pay the loan back.

## Target Audience
- First-time small business owners and aspiring rural entrepreneurs in the Vadodara district (including areas using a basic Android phone and preferring Gujarati or Hindi, as well as English).
- Mentors and advisors helping them compare loan options and plan a realistic shop or service business.

## Our Approach
1. **Deterministic calculations first**: Village and distance lookups (`lib/geo/`), nearby shop and demand-anchor counts, loan repayment schedules (`lib/finance/`), and government scheme rules (`lib/schemes/`) run in server-side JavaScript—never guessed by an LLM.
2. **Traceable sources for every number**: Each figure is tied to its dataset or formula—Overture Maps Places stored in Supabase, DataMeet and WorldPop village data, or deterministic finance and scheme rules. User-entered numbers are kept separate from mapped data.
3. **AI strictly for explanation, with checked fallbacks**: Google Gemini (`lib/advice/`, `lib/chat/`) is used only to explain calculated results, answer "what if" questions around our code's math, or extract structured planner inputs from voice transcripts. Replies pass validation checks (`lib/advice/check.js`, `lib/chat/shape.js`), and ready-made fallback replies (`ready-made.js`) are returned whenever Gemini is unavailable or a check fails.

## Core Features
- **Village lookup & GPS location**: Search villages or use high-accuracy browser geolocation to find the nearest mapped village.
- **Nearby shop & POI analysis**: Counts nearby competitors and demand anchors within 5 km and 10 km, backed by Overture Maps Places data stored in Supabase.
- **Financial roadmap & loan planner**: Estimates loan limits, monthly payment schedules, and daily sales needed to repay.
- **Government scheme comparison**: Compares eligible loan schemes side by side using deterministic rules.
- **AI chat helper & voice input**: Explains calculated numbers via Google Gemini with checked fallbacks, plus browser speech input (`SpeechRecognition`).
- **Multilingual UI**: Available in English (`en`), Gujarati (`gu`), and Hindi (`hi`).
- **PDF export**: Print-ready report export using the browser print dialog (`window.print()`).

## Tech Stack
- **Web framework**: Next.js 16 (App Router), React 19, plain JavaScript & CSS
- **Database & cache**: Supabase (`@supabase/supabase-js`), Upstash Redis (`@upstash/redis`)
- **AI & validation**: Google Gemini (`@google/genai`), Zod (`zod`), `server-only`
- **Maps & data pipeline**: Leaflet (`leaflet`, `react-leaflet`) with OpenStreetMap map tiles, Python & DuckDB scripts for extracting and filtering Overture Maps Places data
- **Testing & linting**: Vitest (`vitest`), ESLint (`eslint`, `eslint-config-next`)

## Project Structure
```
app/          Next.js App Router pages (/, /about, /examples, /report, /schemes) and API routes (app/api/)
components/   UI modules (area, art, chat, extras, home, language, payments, report, schemes, start)
lib/          Core logic (advice, chat, finance, geo, schemes) and server database client (db.js)
data/         Local reference datasets (villages and places CSVs, demo cases)
messages/     UI translations in English (en), Gujarati (gu), and Hindi (hi)
scripts/      Python/DuckDB Overture Maps pipeline and Node data import/seed utilities
supabase/     Database schema and migration SQL files
contracts/    Shared JSON/data shape contracts
docs/         Product specs, data contracts, plain-language guide, and contributor notes
```

For product specs, data shapes, and contributor rules, see `docs/PRD.md`, `docs/CONTRACTS.md`, and `AGENTS.md`.

## API Routes
| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Health check for the server and configured services |
| `/api/villages` | `GET` | Search villages by name (`q`) or find nearest villages by coordinates (`lat`, `lon`) |
| `/api/shops` | `GET` | Query nearby competitors, demand anchors, and village population from Supabase |
| `/api/finance/plan` | `POST` | Calculate loan terms, payment schedule, and daily sales needed to repay |
| `/api/finance/compare` | `POST` | Compare eligible government loan schemes side by side |
| `/api/report` | `POST` | Generate and save a business report with checked AI or ready-made advice |
| `/api/report/[id]` | `GET` | Load a saved report by ID |
| `/api/chat` | `POST` | Answer user questions using calculated results and checked AI replies |
| `/api/voice/extract` | `POST` | Extract structured planner inputs from a voice transcript |

## Local Setup
**Prerequisites**: Node.js and npm. Python with `duckdb` is only needed if you run the Overture Maps extraction/filtering scripts.

```powershell
npm install
Copy-Item .env.example .env.local   # PowerShell (macOS/Linux: cp .env.example .env.local)
# Fill in .env.local with your own keys. Never commit .env.local.
npm run dev
```
Open `http://localhost:3000`. Run a production build with `npm run build` and tests with `npm test`.

## Environment Variables
All server variables are listed in `.env.example` (none may start with `NEXT_PUBLIC_`):

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Supabase project URL for server-side database access |
| `SUPABASE_SECRET_KEY` | Yes | Supabase secret key (`sb_secret_...`), used only on the server |
| `GEMINI_API_KEY` | Optional | Google Gemini API key for AI advice, chat, and voice extraction (falls back to ready-made replies when missing) |
| `GEMINI_MODEL` | Optional | Exact name of the Gemini Flash model to use |
| `OVERPASS_URL` | Optional | OpenStreetMap Overpass endpoint (kept configurable for data scripts) |
| `OVERPASS_USER_AGENT` | Optional | App identifier sent to Overpass/Photon/Nominatim endpoints |
| `UPSTASH_REDIS_REST_URL` | Optional | Upstash Redis REST URL for optional caching |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Upstash Redis REST token for optional caching |

## Database & Data Pipeline
Run these SQL files in the Supabase SQL Editor to create the required tables:
1. `supabase/schema.sql`
2. `supabase/geo_cache_migration.sql`
3. `supabase/scheme_tables.sql`

Data pipeline scripts in `scripts/`:
```powershell
# 1. Extract Overture Maps Places with DuckDB (--area: vadodara or gujarat)
python scripts/extract-overture-places.py --area gujarat

# 2. Filter extracted places into ArthSetu business and anchor categories
python scripts/filter-overture.py

# 3. Import filtered CSV into Supabase (reads SUPABASE_URL and SUPABASE_SECRET_KEY)
node scripts/import-overture-to-supabase.mjs overture_gujarat_filtered.csv

# 4. Optional: seed demo village geo cache rows (supports --village=<name>, --photon-only, --force)
npm run seed:geo
```

## Testing & Verification
```powershell
npm test        # Runs the Vitest unit test suite (live-only tests are skipped without API keys)
npm run lint    # Runs ESLint checks
npm run build   # Verifies the Next.js production build
```

## Data credits
- Village coordinates: [indian_village_boundaries by gggodhwani](https://github.com/gggodhwani/indian_village_boundaries), CC0
- Village codes and names: [DataMeet](https://github.com/datameet/indian_village_boundaries), Open Database License (ODbL). `data/villages_vadodara.csv` is derived from it and shared under the same licence
- People nearby: [WorldPop](https://www.worldpop.org) R2025A, University of Southampton, CC BY 4.0, DOI 10.5258/SOTON/WP00840
- Towns and city areas in `data/places_vadodara.csv`: © OpenStreetMap contributors, ODbL, and [Wikidata](https://www.wikidata.org), CC0
- Shops and nearby landmarks (POIs): [Overture Maps Foundation](https://overturemaps.org) Places dataset (with Open Source Places contributions from [Foursquare](https://opensource.foursquare.com)), plus © OpenStreetMap contributors, ODbL (map tiles)

## Limits
Results are estimates for planning, not a loan approval. The app covers Vadodara district as drawn in 2011. People counts are modelled estimates, and shop data is incomplete.
