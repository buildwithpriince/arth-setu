# Apurva: Advice and languages

*Only Apurva edits this file. Add new entries at the bottom. The format is in `memory/README.md`.*

## Task 2: Facts, blanks and checks
- Created `lib/advice/facts.js` (`buildFacts`), `lib/advice/check.js` (`checkText`, `fillBlanks`), and `lib/advice/facts-check.test.js`.
- Updated `docs/WORDS.md` with Gujarati phrasing and extra banned number words (`thousand`, `हजार`, `હજાર`).
- Tests are written and ready to run with `npm test` once Prince merges the base `package.json`.

## Task 3: English ready-made advice
- Created `lib/advice/shape.js` (`AdviceShape` zod schema, 1–4 items per list), `lib/advice/ready-made.js` (English templates for dairy, retail, textiles), `lib/advice/index.js` (`buildReport`), and `app/api/report/route.js` (`POST /api/report` with `maxDuration = 60` and sample data).

## Task 4: Gemini integration
- Created `lib/advice/prompt.js` (`buildAdvicePrompt`) and `lib/advice/gemini.js` (`askGemini` with `server-only`, `@google/genai`, Zod v4 `z.toJSONSchema`, and 20s timeout).
- Updated `lib/advice/index.js` (`buildReport`) to validate Gemini responses, retry once on failure, and fall back to `ready-made.js`.
- Added offline tests in `lib/advice/gemini-fallback.test.js`.

## Task 5: Hindi and Gujarati ready-made advice and advice.json
- Added Hindi (`hi`) and Gujarati (`gu`) ready-made advice for dairy, retail, and textiles in `lib/advice/ready-made.js`.
- Populated `messages/en/advice.json`, `messages/hi/advice.json`, and `messages/gu/advice.json` with identical keys.
- Added `lib/advice/ready-made.test.js` covering all 9 business × language pairs and `advice.json` key parity.

## Task 6 (in progress): Translate screens.json
- Translated all 164 keys of `messages/en/screens.json` into `messages/hi/screens.json` and `messages/gu/screens.json` using simple `WORDS.md` phrasing and preserving all `{placeholders}`.
- Added `lib/advice/messages.test.js` verifying key parity across `en`, `hi`, and `gu` for `advice.json`, `screens.json`, and `chat.json`.
- `messages/en/chat.json` is still `{}` (waiting on Jeet before translating `hi/chat.json` and `gu/chat.json`).

## Contract alignment fixes (for Prince)
- Updated `app/api/report/route.js` to accept `contracts/report.request.json` (`margin`, `category`, `village_code`, etc.), call real `buildPlan()` from `lib/finance`, and return the full `contracts/report.response.json` shape (`report_id`, `meta`, `inputs`, `location`, `finance`, `comparison`, `advice`).
- Updated `lib/advice/shape.js`, `lib/advice/prompt.js`, `lib/advice/index.js`, and `lib/advice/ready-made.js` to match `advice` (`headline`, `customers`, `chances`, `swot`, `risks`, `competition`, `pricing`, `money`, `next_steps`), use `meta.source` = `"ai"` or `"ready_made"`, and avoid raw `{{blanks}}` when optional facts (`sales_target`, `people_nearby`, `shops_nearby`) are missing.
- Fixed `safer_loan` (`finance.affordability.safer_loan_amount`) and `expected_monthly_sales` (`finance.affordability.expected_monthly_sales`) in `lib/advice/facts.js`.
- Added `lib/advice/report-contract.test.js`; all 5 test files (31 tests) in `lib/advice/` pass.

## Task 6 (complete): Translate chat.json
- Translated all 72 keys of Jeet's `messages/en/chat.json` (PR #11 & #12) into `messages/hi/chat.json` and `messages/gu/chat.json` with exact `{placeholders}` and `WORDS.md` phrasing.

## Task 7 (Part 1) & Task 8: Wire compareSchemes() + Saved reports
- Wired real `compareSchemes()` from `lib/schemes` into `app/api/report/route.js` (keeping sample `location` until Shivam merges `lib/location`).
- Added `lib/advice/save.js` (`saveReport`, `loadReport`), wired `saveReport()` into `POST /api/report` (graceful `report_id: null` fallback if Supabase is unconfigured), and implemented `GET /api/report/[id]` in `app/api/report/[id]/route.js`.
- Added `lib/advice/save-report.test.js`.

## Task 7 (complete): Real location from Shivam's lib/geo & /api/shops
- Wired Shivam's `lib/geo/haversine` (`haversineKm`) and `GET /api/shops` into `app/api/report/route.js` (`buildRealLocation()`), replacing `sampleReport.location` with real village radius counts, WorldPop population, and mapped/fallback shop counts (keeping unavailable counts `null`).

## Task 9: Read-aloud TTS & language check
- Added browser `speechSynthesis` Listen/Stop button to `components/area/Tips.jsx` in English (`en-IN`), Hindi (`hi-IN`), and Gujarati (`gu-IN`) with `listen_advice` and `stop_listening` keys in `messages/*/advice.json`.
- Ticked Task 9 in `work/APURVA.md`.
