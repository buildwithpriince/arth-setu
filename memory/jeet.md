# Jeet: Chatbot and scheme comparison

*Only Jeet edits this file. Add new entries at the bottom. The format is in `memory/README.md`.*

## 17 Dec, 1:54 am: Compare schemes
- **What** — Added three estimates for the same project cost and a validated comparison route.
- **Why this way** — All options use the shared payment schedule. Bank interest is an example input with a 12% default.
- **Files** — `lib/schemes/`, `app/api/finance/compare/route.js`, and their tests.
- **Tested** — 109 tests, lint and build passed. The contract sample and both PRD examples match.
- **Affects others** — Apurva can call `compareSchemes(input)` from `@/lib/schemes` once this branch lands.
