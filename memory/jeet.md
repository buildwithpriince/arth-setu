# Jeet: Chatbot and scheme comparison

*Only Jeet edits this file. Add new entries at the bottom. The format is in `memory/README.md`.*

## 17 Dec, 1:21 am: Offline chatbot prompt
- **What** — Added chat request and AI output validation, a prompt builder, and 23 offline case definitions.
- **Why this way** — The prompt keeps conversation data separate from its rules. The request reuses the finance input checks.
- **Files** — `lib/chat/shape.js`, `lib/chat/prompt.js`, `lib/chat/prompt-cases.json`, and their tests.
- **Tested** — 136 tests passed. Lint and production build passed.
- **Affects others** — P6 can use the prompt and case definitions with Apurva's Gemini wrapper once it is available.
- **Pending** — P6 covers live Gemini trials. Tick Task 1 after those trials pass.
