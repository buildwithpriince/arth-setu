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
