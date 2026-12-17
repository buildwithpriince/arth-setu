# Apurva: Advice and languages

*Only Apurva edits this file. Add new entries at the bottom. The format is in `memory/README.md`.*

## Task 2: Facts, blanks and checks
- Created `lib/advice/facts.js` (`buildFacts`), `lib/advice/check.js` (`checkText`, `fillBlanks`), and `lib/advice/facts-check.test.js`.
- Updated `docs/WORDS.md` with Gujarati phrasing and extra banned number words (`thousand`, `हजार`, `હજાર`).
- Tests are written and ready to run with `npm test` once Prince merges the base `package.json`.

## Task 3: English ready-made advice
- Created `lib/advice/shape.js` (`AdviceShape` zod schema, 1–4 items per list), `lib/advice/ready-made.js` (English templates for dairy, retail, textiles), `lib/advice/index.js` (`buildReport`), and `app/api/report/route.js` (`POST /api/report` with `maxDuration = 60` and sample data).
