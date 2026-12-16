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
