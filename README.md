# ArthSetu

A rural business feasibility and financial roadmap application for first-time entrepreneurs in the Vadodara district, in English (`en`), Gujarati (`gu`), and Hindi (`hi`).

**Code calculates. AI explains. Every number shows its source.**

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

## Run it
*These commands work once Prince has merged the base.*

```bash
npm install
copy .env.example .env.local      # Windows; use cp on Mac or Linux, then fill it in
npm run dev
```
Open http://localhost:3000. Run the tests with `npm test`.

## Data credits
- Village coordinates: [indian_village_boundaries by gggodhwani](https://github.com/gggodhwani/indian_village_boundaries), CC0
- Village codes and names: [DataMeet](https://github.com/datameet/indian_village_boundaries), Open Database License (ODbL). `data/villages_vadodara.csv` is derived from it and shared under the same licence
- People nearby: [WorldPop](https://www.worldpop.org) R2025A, University of Southampton, CC BY 4.0, DOI 10.5258/SOTON/WP00840
- Towns and city areas in `data/places_vadodara.csv`: © OpenStreetMap contributors, ODbL, and [Wikidata](https://www.wikidata.org), CC0
- Shops: © OpenStreetMap contributors, ODbL

## Limits
Results are estimates for planning, not a loan approval. The app covers Vadodara district as drawn in 2011. People counts are modelled estimates, and shop data is incomplete.
