# Prince: Base, money and screens

*Only Prince edits this file. Add new entries at the bottom. The format is in `memory/README.md`.*

## 16 Dec, 6:56 pm: Base
- **What:** Test script, Supabase connection, all eight API routes with sample data, and empty message files for three languages.
- **Why this way:** Routes return the files in `contracts/`, so everyone can build before the real code exists. `getDb()` connects on first use, so the app builds without keys.
- **Files:** package.json, lib/db.js, app/api/, messages/
- **Tested:** Lint and build pass. All eight routes return 200 and match their samples. `getDb()` gives a clear error when keys are missing.
- **Affects others:** Replace the sample in your own `route.js`. For the database, use `import { getDb } from '@/lib/db'`.
- **Not done:** Not tested with a real Supabase project. No live link yet. Routes don't check input. `npm test` fails until the first test file is added.
