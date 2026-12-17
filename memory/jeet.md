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

## 17 Dec, 1:54 am: Compare schemes
- **What** — Added three estimates for the same project cost and a validated comparison route.
- **Why this way** — All options use the shared payment schedule. Bank interest is an example input with a 12% default.
- **Files** — `lib/schemes/`, `app/api/finance/compare/route.js`, and their tests.
- **Tested** — 109 tests, lint and build passed. The contract sample and both PRD examples match.
- **Affects others** — Apurva can call `compareSchemes(input)` from `@/lib/schemes` once this branch lands.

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

## 17 Dec: Live chat provider verification
- **What** — Passed the chat Zod schema to the merged advice provider. Clarified how the prompt uses payment amounts, repayment status and population estimates. Kept the first translation batch keys.
- **Why this way** — The advice wrapper converts the Zod schema for the provider. The reply checker still verifies the response before the app fills in values.
- **Files** — `lib/chat/index.js`, `lib/chat/index.test.js`, `lib/chat/prompt.js`, `lib/chat/prompt-cases.live.test.js` and `messages/en/chat.json`.
- **Tested** — 196 offline tests and lint passed on the AI branch. Each of the 23 live cases passed at least once across the initial run and targeted reruns in an isolated copy with the merged advice and P4 comparison modules.
- **Affects others** — The facts adapter still supplies expected sales and the safer amount from the finance contract. The combined suite needs the Hindi and Gujarati chat files to have the English keys.
- **Pending** — Jeet's hand checks and report are required for Tasks 1 and 6. P7 remains gated on team integration. The chat route on this branch continues to use ready answers until the dependencies can be wired on the feature branch.

## 17 Dec: Wire the live chat route
- **What** — Connected the chat route to Apurva's merged provider and advice helpers and the published P4 comparison code. The production route uses the same dependencies exercised by the live smoke tests.
- **Why this way** — The facts adapter now supplies two finance values and the chat labels. The shared advice builder supplies the other facts.
- **Files** — `app/api/chat/route.js`, `lib/chat/adapter-facts.js` and their tests.
- **Tested** — 247 offline tests passed. The expected Hindi and Gujarati chat key-parity test failed. Lint and the production build passed. Three live route calls passed for an answer, a what-if question and an off-topic question.
- **Affects others** — The AI branch carries the same calculator code as comparison PR #10. The team can land comparison and chat-core before the AI PR to keep its review focused.
- **Pending** — Jeet's hand-test report, the chat translations and the real report integration. Tasks 1 and 6 remain unticked.

## 17 Dec: Finish the chat hand checks
- **What** — The chat redirects language-switch requests to report help and can give the verified loan in English words. It accepts the report's `trade` activity.
- **Why this way** — Code formats the verified amount and the model uses a blank. Chat translates the activity once before scheme comparison.
- **Files** — `lib/chat/`, `app/api/chat/route.test.js`, and `work/JEET.md`.
- **Tested** — Jeet reported the loan answer, approval override, instruction disclosure, long input, both translated what-if calculations, and premium plans checks. The three failed checks passed when rerun against the route. The bad credential produced HTTP 200 with a ready answer. Targeted shape and route tests passed.
- **Pending** — P7 still needs browser rendering checks for Hindi and Gujarati and a real-report check on the live link.

## 17 Dec 2026 — Task 8, one-tap example reports
- **What** — Ticked Task 8. The three cards on `/examples` fill in the practice answers and open `/report` in one tap.
- **Files** — `work/JEET.md`, `app/examples/` and `data/demo-cases.json`.
- **Tested** — The 360 px browser check opened all three expected reports in one tap. Savita was comfortable, Ramesh was tight, and Farida could not afford the loan. [Merged PR #29](https://github.com/buildwithpriince/arth-setu/pull/29)

## 17 Dec 2026 — Task 9, Gujarati PDF on Android
- **What** — Recorded Jeet's Android PDF check from 17 December 2026 after [PR #34](https://github.com/buildwithpriince/arth-setu/pull/34) merged.
- **Tested** — Gujarati letters and the ₹ sign were correct. The first and last payment rows were present, no rows were cut between pages, and the coloured bars were present.
- **Pending** — Buttons were still visible in the PDF. Task 9 stays open until the buttons are hidden and the Android PDF is checked again.
