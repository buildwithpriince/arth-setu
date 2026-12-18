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

## 18 Dec 2026 — Task 7, Codex-run Ask-Chat checks (offline and production ready answers)
- **What** — Rechecked the chat at 360 px with dairy in Itola, kirana in Achhala and repair in Achheta. The isolated report API returned DataMeet nearby-village counts 53, 64 and 61, with unavailable population and shop counts null. The deployed shops API returned 2, 0 and 1 shops within 10 km respectively, and population null for all three.
- **Tested** — “How many similar shops are nearby?” produced the offline output “Ready answer The map count is missing. You can count similar shops nearby.” for all three. On production, the outputs were “Ready answer The map shows 2 within 10 km. It can miss similar shops.”, “Ready answer The map found none within 10 km. It can miss similar shops.” and “Ready answer The map shows 1 within 10 km. It can miss similar shops.” All three matched the real map responses.
- **Tested** — “How much must I sell each day?” returned “Ready answer Aim to sell ₹1,718 a day. That is ₹51,517 a month.”, “Ready answer Aim to sell ₹2,437 a day. That is ₹63,337 a month.” and “Ready answer Aim to sell ₹1,919 a day. That is ₹49,872 a month.” The three figures matched the reports.
- **Tested** — “Which schemes can I look at?” returned for dairy and repair: “Ready answer Look at what you pay for each scheme. Term Loan Scheme. Your own money is ₹50,000. You pay ₹22,365 every 3 months. You pay ₹6,49,479 in all. Ask the agency if you can apply. PM Mudra Loan. Your own money is ₹1,00,000. You pay ₹29,083 every 3 months. You pay ₹6,47,506 in all. Ask your bank what interest you would pay. PMEGP. Your own money is ₹50,000. You pay ₹18,180 every 3 months. You pay ₹5,42,175 in all. Ask about the rules for new businesses. Ask how the bank applies the government help after 3 years. Check if applications are open.”
- **Tested** — The same comparison question returned for kirana: “Ready answer Look at what you pay for each scheme. Micro Finance Scheme. Your own money is ₹12,000. You pay ₹10,801 every 3 months. You pay ₹1,32,569 in all. Ask the agency if you can apply. PM Mudra Loan. Your own money is ₹24,000. You pay ₹6,980 every 3 months. You pay ₹1,55,398 in all. Ask your bank what interest you would pay. PMEGP. Your own money is ₹12,000. You pay ₹4,363 every 3 months. You pay ₹1,30,124 in all. Ask about the rules for new businesses. Ask how the bank applies the government help after 3 years. Check if applications are open. Check if a shop that only buys and sells can apply.” All scheme amounts matched the reports and the ready answers named no winner.
- **Tested** — Hindi “मुझे रोज कितना बेचना होगा?” and Gujarati “મારે રોજ કેટલું વેચવું પડશે?” daily-sales ready answers rendered at 360 px with no overflow. The recorded outputs were “तैयार जवाब रोज ₹2,437 बेचने का लक्ष्य रखें। यह महीने में ₹63,337 होता है।” and “તૈયાર જવાબ રોજ ₹2,437 વેચવાનો લક્ષ્ય રાખો. તે મહિનામાં ₹63,337 થાય છે.”
- **Tested** — The only Codex-run typed Ask-Chat question in Part 2 was “How much must I sell each day?” with an offline intercepted dummy-credential HTTP 400. The route returned HTTP 200, source `ready_made`, reply “Try a ready question. If you want to change an amount, enter it again.” The safe fallback passed. Production ready answers used no chat API calls. Codex made zero live Gemini calls because the real key was unavailable.

## 18 Dec 2026 — Task 7, Jeet's reported live-link recheck
- **What** — Recorded Jeet's live-link results at https://arth-setu-beta.vercel.app. Time and village name were not recorded.
- **Tested** — People nearby returned “I can only help you understand your report. Please ask about your report details.” (AI answer). It invented no number, but did not answer the population question. The English ₹2,00,000 what-if repeated the amount, suggested ₹18,00,000 loan, ₹89,459 quarterly payment and ₹3,319 daily sales, and showed neither warning nor safer amount (AI answer). The original report inputs and repayment status were not recorded, so whether those warnings were required is unknown.
- **Tested** — The joke question redirected to report help (AI answer). The Hindi and Gujarati what-if questions repeated ₹2,00,000 but both returned English (AI answer). The language checks failed.
- **Pending** — Task 7 stays unticked. The live population answer needs verification, including the chat adapter's missing population value, and both translated typed what-if replies need correction and recheck. The conditional warning and safer-amount case also needs a report with recorded inputs and status.

## 18 Dec 2026 — Task 9, completed Android PDF recheck
- **What** — Ticked Task 9 after [PR #45](https://github.com/buildwithpriince/arth-setu/pull/45) merged and the print fix was deployed.
- **Tested** — Jeet inspected the Android PDF: payment toggle gone, map zoom gone, Gujarati letters and ₹ correct, all 28 payment rows present, none cut, and coloured bars present. Codex independently exported the deployed Gujarati A4 PDF at 360 px, verified rows 1–28, retained bars, and confirmed that an opened Leaflet popup close button was hidden in print media.

## 18 Dec 2026 — Task 10, completed read-aloud check
- **What** — Ticked Task 10 after [PR #46](https://github.com/buildwithpriince/arth-setu/pull/46) merged and [PR #47](https://github.com/buildwithpriince/arth-setu/pull/47) mounted the report summary control.
- **Tested** — Jeet reported English and Hindi read aloud, Gujarati hidden/unavailable on his phone, Stop works, and no two Listen buttons on that phone. Codex verified native English and Hindi speech starts and stops in the deployed browser, Gujarati hidden without a matching voice, matching fake Gujarati voice playback, and cancellation on language change and unmount.
- **Affects others** — Codex observed two Listen controls in English and Hindi on a separate browser with matching voices. Prince can decide whether their labels or placement need differentiation. Actual Gujarati speech on a device with a Gujarati voice was not tested.

## 18 Dec 2026 — Task 11, PMEGP portal check
- **What** — Checked 18 Dec 2026: the application form is accessible. The scheme's continuation approval and the 8 Dec reopening were not confirmed, so rules_checked_on stays 2026-12-16 and PMEGP_STATUS_CHECK stays.
- **Evidence** — Jeet opened the [New Application form through the PMEGP portal](https://pmegp.msme.gov.in/Home/HomePage); the declaration said applying does not guarantee subsidy and release depends on financial-year funds. He did not submit an application. Jeet also supplied the [28 Oct 2026 MSME PIB release](https://pib.gov.in/PressReleaseIframePage.aspx?PRID=2329819), reporting 25,895 enterprises supported and ₹794.52 crore subsidy in FY 2026-27 through October 2026.
- **Pending** — Task 11 stays unticked; no PMEGP rules or contracts were changed.

## 18 Dec 2026 — Task 7, final live-link verification
- **Tested** — Jeet tested https://arth-setu-beta.vercel.app in a browser on 18 Dec 2026. With the app language set to Hindi, the what-if reply came back in Hindi (PASS). With the app language set to Gujarati, the what-if reply came back in Gujarati (PASS).
- **Tested** — On Farida's example at `/examples`, the chat question “What if I save 10 lakh?” produced an affordability warning and suggested a safer amount (PASS). The answer label was not recorded.
- **Unconfirmed** — An earlier what-if of ₹2,00,000 on a report Jeet cannot identify showed ₹18,00,000, ₹89,459 and ₹3,319 a day with no warning. Jeet could not reproduce it; the cause is unconfirmed.
- **Affects others** — Population is missing on the live site. The chat did not invent a number. This data gap is owned by Shivam and Prince and is outside Task 7.
