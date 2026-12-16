# Jeet: Chatbot and scheme comparison

*Only Jeet edits this file. Add new entries at the bottom. The format is in `memory/README.md`.*

## 17 Dec, 1:21 am: Offline chatbot prompt
- **What** — Added chat request and AI output validation, a prompt builder, and 23 offline case definitions.
- **Why this way** — The prompt keeps conversation data separate from its rules. The request reuses the finance input checks.
- **Files** — `lib/chat/shape.js`, `lib/chat/prompt.js`, `lib/chat/prompt-cases.json`, and their tests.
- **Tested** — 136 tests passed. Lint and production build passed.
- **Affects others** — P6 can use the prompt and case definitions with Apurva's Gemini wrapper once it is available.
- **Pending** — P6 covers live Gemini trials. Tick Task 1 after those trials pass.

## 17 Dec, 1:36 am: Chat window
- **What** — Added the chat button and window, six ready questions, and a 15-question limit for typed messages.
- **Why this way** — Ready questions stay available after the limit. Retry keeps the submitted text and reuses its slot.
- **Files** — `components/chat/` and `messages/en/chat.json`.
- **Tested** — 136 tests passed, along with lint and build. Browser checks passed for mobile and desktop, including retry at the limit. Jeet confirmed 360 × 800.
- **Pending** — P3 connects the ready questions to the report. P6 replaces the isolated sample reply with the chat route.

## 17 Dec, 1:58 am: Six ready questions
- **What** — The six buttons explain the report or give a short definition before a report exists.
- **Why this way** — Each answer uses report values and translation keys. Missing counts and skipped inputs get their own messages.
- **Files** — `lib/chat/ready-made.js`, its tests, `components/chat/`, and `messages/en/chat.json`.
- **Tested** — 153 tests, lint and build passed. All six answers worked at 360 × 800 with and without a report and made zero chat requests.
- **Affects others** — Prince can mount the chat button on the report. Apurva can translate the new chat keys.

## 17 Dec, 2:01 am: What-if calculation
- **What** — Checks proposed changes and repeats their amounts in a reply based on the updated plan.
- **Why this way** — The calculator runs once. An unaffordable or tight result includes the safer amount.
- **Files** — `lib/chat/what-if.js`, its tests, `lib/chat/messages.js`, and `messages/en/chat.json`.
- **Tested** — 172 tests, lint and build passed. The ₹2,00,000 scenario matches the chat contract numbers.

## 17 Dec, 2:07 am: Chat route and offline fallback
- **What** — Connected typed chat to the route, added the facts adapter, and removed the typed sample reply.
- **Why this way** — The model path uses one injected provider call. The route gives a ready answer while the provider is unavailable.
- **Files** — `app/api/chat/route.js`, `lib/chat/`, `components/chat/`, and `messages/en/chat.json`.
- **Tested** — 191 offline tests, lint and build passed. At 360 × 800, a typed question got the fallback and a ready question made no request.
- **Pending** — Merge and wire Apurva's advice helpers and the comparison branch, then run the 23 live cases and hand checks. Tasks 1 and 6 are unticked.
