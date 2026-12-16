# Rules for AI coding agents

Antigravity loads this file automatically. Follow it in every task.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project
UdyamKhata helps a first-time rural entrepreneur answer: "Will this business work in my village?", "What loan can I get?" and "How much must I sell to repay it?"

**Main rule: code calculates, AI explains.** The AI never produces a result. Results come from our code, and each one carries its source. The chatbot may *read* a number the user typed, but our code checks it and does the calculation.

## Read before coding
1. `docs/PRD.md`: what we are building and what we are not
2. `docs/CONTRACTS.md`: exact data shapes
3. The work file of the person you are helping, in `work/`, and the PRDs it names
4. `memory/decisions.md` and all four logs in `memory/`, to see what is already built

If the user has not said who they are (Prince, Jeet, Shivam or Apurva), ask first.

## Stack (do not add to it)
- Next.js App Router, React, plain JavaScript, plain CSS
- `@supabase/supabase-js`, `@upstash/redis`, `@google/genai`, `zod`, `server-only`
- Tests: `vitest`
- Not allowed: TypeScript, Tailwind, UI kits, Redux, ORMs, LangChain, vector databases, PDF libraries, login systems, a second backend

If a task seems to need a new package, stop and ask. Explain what it does and how to manage without it.

## Who owns what
| Person | May edit | Branch prefix |
|---|---|---|
| Prince | `lib/finance/`, `lib/db.js`, `app/api/health/`, `app/api/finance/plan/`, `app/` pages except `app/examples/`, `components/` except `components/chat/` and `components/extras/`, styles, `messages/en/screens.json`, `supabase/`, `contracts/` | `feat/prince-` |
| Jeet | `lib/chat/`, `lib/schemes/`, `app/api/chat/`, `app/api/finance/compare/`, `components/chat/`, `components/extras/`, `app/examples/`, `app/print.css`, `data/demo-cases.json`, `messages/en/chat.json` | `feat/jeet-` |
| Shivam | `lib/location/`, `lib/cache.js`, `app/api/villages/`, `app/api/shops/`, other files in `data/`, `scripts/` | `feat/shivam-` |
| Apurva | `lib/advice/`, `app/api/report/`, `messages/en/advice.json`, all of `messages/hi/` and `messages/gu/`, `docs/WORDS.md` | `feat/apurva-` |

Each person also edits their own log in `memory/`. They tick tasks in their own `work/` file. Prince also edits `memory/decisions.md`.

Only edit the folders of the person you are helping. If another folder needs a change, describe it so the user can ask its owner. Never change `contracts/` or `docs/CONTRACTS.md` unless the user says the whole team agreed.

## How to work
1. Before writing code, give a short plan: files, functions, and why. Wait for approval.
2. Do one small task at a time, at most about 150 changed lines.
3. After each task, explain the code in plain language, then give one "what if the judge asks" question with its answer.
4. Write or update tests for every calculation. Run them and show the result.
5. When a task is finished and its tests pass, draft an entry at the bottom of that person's log, in the format in `memory/README.md`. Write only what was really done and tested. Never edit another person's log or change old entries.
6. **Never run `git commit`, `git push` or `git merge`.** The user does this after reading the code.

## Code style
- The team must explain every line to judges. Choose the simple version over the clever one.
- Functions under 30 lines with clear names.
- Comments explain *why*, not *what*.
- Rates, limits and thresholds are named constants or data, never buried in logic.
- Money is whole rupees. Interest rates are stored as whole numbers: 6.5% is `650`.
- `route.js` files only check input, call one function from `lib/` and return the result.

## Server and browser
- Files that use a secret key start with `import 'server-only'`. Only `lib/db.js`, `lib/cache.js` and `lib/advice/gemini.js` read secrets.
- No secret name may start with `NEXT_PUBLIC_`. The browser never talks to Supabase, Redis, Gemini or Overpass directly.
- Use `'use client'` only on components that need clicks, typing or state.

## Words on screen
- Use only the simple words in `docs/WORDS.md`. No "moratorium", "EMI", "margin", "DSCR", "SWOT" or "principal" on screen.
- Short sentences. One idea each. No English idioms.

## Honesty rules
- Never invent data: people, prices, profit rates, shop counts, scheme rules or sources. Use `null` with quality `missing`.
- "No shops on the map" is never shown as "no shops".
- Never call a result an approved loan. It is an estimate, and the bank or agency decides.
- Never hide an error with an empty `catch`.

## Privacy
Do not collect names, phone numbers, caste, Aadhaar or bank details. Never save `special_group`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
