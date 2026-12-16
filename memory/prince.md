# Prince: Base, money and screens

*Only Prince edits this file. Add new entries at the bottom. The format is in `memory/README.md`.*

## 16 Dec, 6:56 pm: Base
- **What:** Test script, Supabase connection, all eight API routes with sample data, and empty message files for three languages.
- **Why this way:** Routes return the files in `contracts/`, so everyone can build before the real code exists. `getDb()` connects on first use, so the app builds without keys.
- **Files:** package.json, lib/db.js, app/api/, messages/
- **Tested:** Lint and build pass. All eight routes return 200 and match their samples. `getDb()` gives a clear error when keys are missing.
- **Affects others:** Replace the sample in your own `route.js`. For the database, use `import { getDb } from '@/lib/db'`.
- **Not done:** Not tested with a real Supabase project. No live link yet. Routes don't check input. `npm test` fails until the first test file is added.

## 16 Dec, 7:55 pm: Base is live
- **What:** The base is merged and running at https://arth-setu-beta.vercel.app.
- **Tested:** All eight live routes match their samples. `getDb()` can read all five Supabase tables from Prince's computer. A fresh clone installs and builds without keys.
- **Not done:** The tables are empty until Shivam loads them. The Supabase keys on Vercel are not tested, because no route uses the database yet.

## 16 Dec, 7:55 pm: Loan and scheme
- **What:** Works out the project cost, scheme, loan, own money, extra cash and unused savings.
- **Why this way:** Scheme rules are a list, so a new scheme is one new entry. 90% uses whole numbers, because 0.9 is not exact in JavaScript.
- **Files:** lib/finance/schemes.js, lib/finance/plan.js, lib/finance/plan.test.js
- **Tested:** 13 tests pass, including the loan parts of all eight agreed cases.
- **Affects others:** Nothing to use yet. `buildSchedule()` for Jeet comes next.
- **Not done:** No payments or interest yet. Savings limits are not checked here; the API route will do that.

## 16 Dec, 8:05 pm: Payment table
- **What:** `buildSchedule()` gives the payment every 3 months, the total paid and the table for every quarter.
- **Why this way:** Every amount is rounded to whole rupees, and the last payment clears the few rupees left over, so the balance ends at 0.
- **Files:** lib/finance/schedule.js, lib/finance/index.js, lib/finance/schedule.test.js, vitest.config.mjs
- **Tested:** 26 tests pass. All eight agreed cases and every row of the sample table match.
- **Affects others:** Jeet can use `import { buildSchedule } from '@/lib/finance'`. **Pass `rate: 1200` for 12%, not `12`.** Everyone's tests can now use `@/` and load files that start with `server-only`.
- **Not done:** `buildPlan()` is not ready. `/api/finance/plan` still returns the sample.

## 16 Dec, 8:12 pm: Sales calculator
- **What:** Works out the sales needed per month and per day, if the user can repay, a safer loan, and how the money splits.
- **Why this way:** The ratio is rounded down, so 0.996 never shows as 1.00. The safer loan keeps the same scheme's interest and time, so it is an estimate.
- **Files:** lib/finance/sales.js, lib/finance/sales.test.js. schedule.js now exports `RATE_DIVISOR`.
- **Tested:** 38 tests pass. The three examples in `money.md` and the sales numbers in the sample match.
- **Affects others:** Nothing to use yet. `buildPlan()` comes next.
- **Not done:** Doesn't handle seasonal sales. `/api/finance/plan` still returns the sample.

## 16 Dec, 8:19 pm: buildPlan() and the real finance route
- **What:** `buildPlan(input)` returns the full plan. `POST /api/finance/plan` now checks the input and returns real results, not the sample.
- **Why this way:** The input limits are in one place, so the route, the report and the chatbot all follow the same rules.
- **Files:** lib/finance/plan.js, lib/finance/input.js, lib/finance/index.js, lib/finance/build-plan.test.js, app/api/finance/plan/route.js
- **Tested:** 58 tests pass. The result equals the agreed sample exactly, and bad input returns 400.
- **Affects others:** Use `import { buildPlan, planInput, planFields } from '@/lib/finance'`. Check input with `planInput` first. Apurva can add report fields with `planInput.safeExtend({ ... })`. Jeet can check one change with `planFields.margin`.
- **Not done:** Error messages are in English only.

## 16 Dec, 8:40 pm: Scheme tables
- **What:** A SQL file that adds `scheme_configs` and `alternative_scheme_configs` to Supabase.
- **Why this way:** The tables only show scheme details. Calculations stay in code, where tests protect them.
- **Files:** supabase/scheme_tables.sql, lib/finance/scheme-table.test.js
- **Tested:** 60 tests pass. A test fails if the two given schemes differ between the SQL file and the code.
- **Affects others:** Jeet must check the Mudra and PMEGP rows and fill in `checked_on`. Also keep them the same as `lib/schemes/rules.js`.
- **Not done:** Not run on Supabase yet. No route reads these tables yet. No test covers the Mudra and PMEGP rows.

## 16 Dec, 9:36 pm: ArthSetu name, language switch and colours
- **What:** The app is now called ArthSetu. `useLanguage()` gives text in the chosen language and remembers the choice. New colours for the kite design.
- **Why this way:** No downloaded fonts, because most users have low-cost phones. The Hindi and Gujarati fonts were 257 KB and 159 KB, and phones already have those letters.
- **Files:** components/language/, app/layout.js, app/globals.css, messages/en/screens.json, docs/prd/screens.md, and the name in README.md, AGENTS.md, package.json and docs/
- **Tested:** 64 tests pass. In a browser at 360px, the switch works and the choice stays after a reload.
- **Affects others:** Jeet can use `const { t } = useLanguage('chat')` from `@/components/language/useLanguage`. Apurva can translate `messages/en/screens.json`; missing lines show in English.
- **Not done:** No cover page yet. Not tested on a real phone. The scheme tables from the last entry are now live in Supabase, and their values match the file.

## 16 Dec, 9:40 pm: Kite cover
- **What:** The cover page. Three loan sizes change the kite, and one that is too big lifts the person off the roof. Also a header with a language list, and an empty `/start` page.
- **Why this way:** Only `transform` moves, and only after a tap, so it stays smooth on low-cost phones. The three results come from `buildPlan()`, not from typed text.
- **Files:** app/page.js, app/start/page.js, components/cover/, components/Header.jsx, components/StatusLabel.jsx, components/formatRupees.js, messages/en/screens.json
- **Tested:** 65 tests pass. It fits 360x640 and works at 320px wide. With a laptop processor slowed 6 times, every frame took under 34 ms. The first visit downloads about 154 KB.
- **Affects others:** `t()` can fill blanks: `t('cover_example', { sales: '₹500' })`. Apurva must keep `{sales}` in the translations. Jeet can use `formatRupees()` and `<StatusLabel />`.
- **Not done:** Hindi and Gujarati text is missing, so those buttons show English. Not tested on a real phone. "See an example" is hidden until Jeet's page is merged.

## 16 Dec, 9:47 pm: Cover picture fills the screen
- **What:** The kite picture now grows with the phone, and the roofs reach both edges. The language buttons are A, अ and અ beside the name. The kite has a ₹ sign and a curved string.
- **Why this way:** The old picture was always 210px high, so tall phones showed a gap. On an iPhone, Safari's bar also covered part of the start button. `--screen` uses `100svh`, which leaves out the browser's bars.
- **Files:** components/cover/, components/language/translate.js, app/globals.css, app/layout.js
- **Tested:** 65 tests pass. Looked at six sizes from 320x568 to 1280x720. The button is fully visible from 360x640 up. With a laptop processor slowed 6 times, every frame took under 34 ms.
- **Affects others:** Use `var(--screen)` instead of `100vh` for full-height pages.
- **Not done:** This version has not been opened on a real phone yet.
