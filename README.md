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

## Start here
1. **Your own file in `work/`:** your tasks in order, ready to give to your AI
2. `docs/PLAN.md`: roles, 3-day schedule, Git steps
3. `docs/PRD.md`: what we are building
4. `docs/CONTRACTS.md`: data shapes
5. `docs/prd/`: full details of each part
6. `docs/WORDS.md`: the simple words we use
7. `docs/JUDGE-PREP.md`: questions to practise
8. `memory/`: what each person has built so far

`AGENTS.md` holds the rules for AI coding tools.

## How it fits together
```
Browser → Next.js server → lib/finance    loan, sales calculator
                         → lib/schemes    given schemes, Mudra, PMEGP
                         → lib/location   Redis → Overpass → Supabase copy
                         → lib/advice     Gemini → checks → ready-made backup
                         → lib/chat       question → Gemini → our calculation → checked reply
                         → Supabase       villages, shops, rates, prices, reports
```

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
