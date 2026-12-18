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

## 16 Dec, 8:05 pm: Payment table
- **What:** `buildSchedule()` gives the payment every 3 months, the total paid and the table for every quarter.
- **Why this way:** Every amount is rounded to whole rupees, and the last payment clears the few rupees left over, so the balance ends at 0.
- **Files:** lib/finance/schedule.js, lib/finance/index.js, lib/finance/schedule.test.js, vitest.config.mjs
- **Tested:** 26 tests pass. All eight agreed cases and every row of the sample table match.
- **Affects others:** Jeet can use `import { buildSchedule } from '@/lib/finance'`. **Pass `rate: 1200` for 12%, not `12`.** Everyone's tests can now use `@/` and load files that start with `server-only`.
- **Not done:** `buildPlan()` is not ready. `/api/finance/plan` still returns the sample.

## 16 Dec, 8:12 pm: Sales calculator
- **What:** Works out the sales needed per month and per day, if the user can repay, a safer loan, and how the money splits.
- **Why this way:** The ratio is rounded down, so 0.996 never shows as 1.00. The safer loan keeps the same scheme's interest and time, so it is an estimate.
- **Files:** lib/finance/sales.js, lib/finance/sales.test.js. schedule.js now exports `RATE_DIVISOR`.
- **Tested:** 38 tests pass. The three examples in `money.md` and the sales numbers in the sample match.
- **Affects others:** Nothing to use yet. `buildPlan()` comes next.
- **Not done:** Doesn't handle seasonal sales. `/api/finance/plan` still returns the sample.

## 16 Dec, 8:19 pm: buildPlan() and the real finance route
- **What:** `buildPlan(input)` returns the full plan. `POST /api/finance/plan` now checks the input and returns real results, not the sample.
- **Why this way:** The input limits are in one place, so the route, the report and the chatbot all follow the same rules.
- **Files:** lib/finance/plan.js, lib/finance/input.js, lib/finance/index.js, lib/finance/build-plan.test.js, app/api/finance/plan/route.js
- **Tested:** 58 tests pass. The result equals the agreed sample exactly, and bad input returns 400.
- **Affects others:** Use `import { buildPlan, planInput, planFields } from '@/lib/finance'`. Check input with `planInput` first. Apurva can add report fields with `planInput.safeExtend({ ... })`. Jeet can check one change with `planFields.margin`.
- **Not done:** Error messages are in English only.

## 16 Dec, 8:40 pm: Scheme tables
- **What:** A SQL file that adds `scheme_configs` and `alternative_scheme_configs` to Supabase.
- **Why this way:** The tables only show scheme details. Calculations stay in code, where tests protect them.
- **Files:** supabase/scheme_tables.sql, lib/finance/scheme-table.test.js
- **Tested:** 60 tests pass. A test fails if the two given schemes differ between the SQL file and the code.
- **Affects others:** Jeet must check the Mudra and PMEGP rows and fill in `checked_on`. Also keep them the same as `lib/schemes/rules.js`.
- **Not done:** Not run on Supabase yet. No route reads these tables yet. No test covers the Mudra and PMEGP rows.

## 16 Dec, 9:36 pm: ArthSetu name, language switch and colours
- **What:** The app is now called ArthSetu. `useLanguage()` gives text in the chosen language and remembers the choice. New colours for the kite design.
- **Why this way:** No downloaded fonts, because most users have low-cost phones. The Hindi and Gujarati fonts were 257 KB and 159 KB, and phones already have those letters.
- **Files:** components/language/, app/layout.js, app/globals.css, messages/en/screens.json, docs/prd/screens.md, and the name in README.md, AGENTS.md, package.json and docs/
- **Tested:** 64 tests pass. In a browser at 360px, the switch works and the choice stays after a reload.
- **Affects others:** Jeet can use `const { t } = useLanguage('chat')` from `@/components/language/useLanguage`. Apurva can translate `messages/en/screens.json`; missing lines show in English.
- **Not done:** No cover page yet. Not tested on a real phone. The scheme tables from the last entry are now live in Supabase, and their values match the file.

## 16 Dec, 9:40 pm: Kite cover
- **What:** The cover page. Three loan sizes change the kite, and one that is too big lifts the person off the roof. Also a header with a language list, and an empty `/start` page.
- **Why this way:** Only `transform` moves, and only after a tap, so it stays smooth on low-cost phones. The three results come from `buildPlan()`, not from typed text.
- **Files:** app/page.js, app/start/page.js, components/cover/, components/Header.jsx, components/StatusLabel.jsx, components/formatRupees.js, messages/en/screens.json
- **Tested:** 65 tests pass. It fits 360x640 and works at 320px wide. With a laptop processor slowed 6 times, every frame took under 34 ms. The first visit downloads about 154 KB.
- **Affects others:** `t()` can fill blanks: `t('cover_example', { sales: '₹500' })`. Apurva must keep `{sales}` in the translations. Jeet can use `formatRupees()` and `<StatusLabel />`.
- **Not done:** Hindi and Gujarati text is missing, so those buttons show English. Not tested on a real phone. "See an example" is hidden until Jeet's page is merged.

## 16 Dec, 9:47 pm: Cover picture fills the screen
- **What:** The kite picture now grows with the phone, and the roofs reach both edges. The language buttons are A, अ and અ beside the name. The kite has a ₹ sign and a curved string.
- **Why this way:** The old picture was always 210px high, so tall phones showed a gap. On an iPhone, Safari's bar also covered part of the start button. `--screen` uses `100svh`, which leaves out the browser's bars.
- **Files:** components/cover/, components/language/translate.js, app/globals.css, app/layout.js
- **Tested:** 65 tests pass. Looked at six sizes from 320x568 to 1280x720. The button is fully visible from 360x640 up. With a laptop processor slowed 6 times, every frame took under 34 ms.
- **Affects others:** Use `var(--screen)` instead of `100vh` for full-height pages.
- **Not done:** This version has not been opened on a real phone yet.

## 16 Dec, 10:39 pm: New home page in green and off-white
- **What:** The home page replaces the pink cover. Four savings amounts change the loan, daily sales, answer and kite. Below that are three "How it works" steps. One header with language buttons is now on every page.
- **Why this way:** Judges and users see the app working straight away. `buildPlan()` calculates the example while the app is built, so phones don't download the loan code.
- **Files:** app/page.js, app/globals.css, app/layout.js, components/home/, components/Header.jsx, components/StatusLabel.module.css, components/language/translate.js, messages/en/screens.json, docs/prd/screens.md
- **Tested:** 65 tests pass. Looked at phone and laptop sizes, and measured five widths from 320 to 1280. With a laptop processor slowed 6 times, every frame took under 34 ms.
- **Affects others:** Apurva, the lines in messages/en/screens.json changed. Keep the names inside { } as they are. Everyone, use `var(--brand)`, `var(--card)` and `var(--line)`. The old pink colours are gone.
- **Not done:** Speak and See an example are hidden. Hindi and Gujarati text is missing. Not opened on a real phone.

## 16 Dec, 11:10 pm: Full home page with street, loan bridge and village map
- **What:** This replaces the 10:39 pm home page. It shows all features, a street with our three example shops, a loan planner, a bridge with one pillar for each payment, the scheme table and a map of real villages. The header has a menu.
- **Why this way:** A judge can see the whole solution on one page. Our own drawings need no photos. Everything except the loan planner is worked out while the app is built, so phones do less work.
- **Files:** app/page.js, app/layout.js, app/globals.css, components/home/, components/bridge/, components/art/, components/Header.jsx, messages/en/screens.json, docs/prd/screens.md
- **Tested:** 65 tests pass, lint is clean and the app builds. Looked at 360 and 1366 wide. Nothing is wider than the screen at 320, 360 and 1366.
- **Affects others:** Apurva, the lines in screens.json changed again. Jeet, the scheme table shows the agreed sample from contracts/. Everyone, give your feature a link in Home.jsx when it works.
- **Not done:** Features that are not built show "Coming soon". Not opened on a real phone, and speed was not measured again.

## 16 Dec, 11:10 pm: New font for the whole website
- **What:** English text now uses Manrope instead of Hind Vadodara. Headings are bolder and a little smaller. Number and label sizes were adjusted, because Manrope letters are wider.
- **Why this way:** Manrope looks more professional, is easy to read and has the rupee sign. One file holds every thickness. Hindi and Gujarati use the phone's own letters.
- **Files:** app/layout.js, app/globals.css, components/Header.module.css, components/home/, components/bridge/LoanBridge.jsx, docs/prd/screens.md
- **Tested:** Not tested. Only checked that the font has the rupee sign.
- **Affects others:** Use `var(--font-main)` if you need to name the font. Most parts get it without any change.
- **Not done:** Not looked at on a laptop or phone yet.

## 16 Dec, 11:19 pm: Questions page
- **What:** `/start` asks five questions: village, business, savings, similar shops and sales. The loan and daily sales update while typing. The last step shows a short result. "Use my location" finds the nearest village.
- **Why this way:** All answers sit in one `useState`, so going back loses nothing. The village list comes with the page, so search works at once on a slow connection. The location is compared on the phone and never sent.
- **Files:** app/start/page.js, components/start/, components/home/villages.js, components/home/Home.jsx, lib/finance/schemes.js, lib/finance/input.js, messages/en/screens.json
- **Tested:** 80 tests pass, 15 of them new. Lint is clean and the app builds. The page is about 28 KB when compressed.
- **Affects others:** Shivam, the screen does not call `/api/villages`. It will call `/api/shops` when real shops are ready. Apurva, there are new lines in screens.json.
- **Not done:** Not opened in a browser or on a phone. Answers are lost if the page is refreshed. No speaking yet.

## 17 Dec, 12:15 pm: New look for the whole website
- **What:** Cream paper background, dark green, thin lines and small corners. English headings use Newsreader and other English text uses Plus Jakarta Sans. This replaces Manrope.
- **Why this way:** The colours and corner size are set once in globals.css, so every page changed together. Headings download one thickness (23 KB) instead of all of them (57 KB).
- **Files:** app/globals.css, app/layout.js, the CSS files in components/, components/home/AreaMap.jsx, docs/prd/screens.md, memory/decisions.md
- **Tested:** 101 tests pass, lint is clean and the app builds. Looked at `/` and the first question on `/start` at 360 and 1366 wide, and `/` in Hindi. Nothing is wider than the screen.
- **Affects others:** Use `var(--corner)` for corners, `var(--line)` for lines and `var(--font-heading)` for headings.
- **Not done:** The pages are the same as before, only the look changed. Not opened on a real phone.

## 17 Dec, 12:40 pm: New first page with three steps
- **What:** `/` now asks for the village, business and savings on one page, with a loan sheet that changes while typing. "Check if I can repay" opens the sales questions with a live answer. "Try an example" fills in everything. The old home page is at `/about`, and `/start` is gone.
- **Why this way:** All answers sit in one `useState`, so going back loses nothing. Examples use the phone's own menu, which never covers the page. Savings start at ₹50,000 so the sheet shows numbers at once.
- **Files:** app/page.js, app/about/page.js, components/Header.jsx, components/start/, components/home/Home.jsx, components/art/drawings.js, messages/en/screens.json, docs/prd/screens.md
- **Tested:** All 98 tests pass, lint is clean and the app builds. Looked at 360 and 1366 wide, in English and Gujarati. ₹14,000, ₹14,010, ₹6,00,000 and all three examples give the right results.
- **Affects others:** Apurva, I added draft Hindi and Gujarati in your files. Please check app_subtitle, try_example, quick_villages, optional_details, unused_savings and make_plan. They need a fluent speaker. Jeet, examples open from the header. Everyone, /about lists only features that work, so add a line to `FEATURES` in Home.jsx when yours does.
- **Not done:** Only our village list can be searched. Only three businesses. No voice. Not opened on a real phone.

## 17 Dec, 12:50 pm: One font for all English text
- **What:** All English text now uses Bricolage Grotesque. It replaces Newsreader and Plus Jakarta Sans.
- **Why this way:** The team prefers how it looks. One file holds every thickness, about 59 KB with the rupee sign instead of 71 KB for two fonts.
- **Files:** app/layout.js, app/globals.css, docs/prd/screens.md
- **Tested:** All 98 tests pass and the app builds. Looked at `/` and `/about` at 360 and 1366 wide.
- **Affects others:** `var(--font-heading)` is gone. Headings get the font without any change.
- **Not done:** Not opened on a real phone.

## 17 Dec, 12:25 pm: Report page with "Your loan"
- **What:** `/report` shows the main numbers, the sales questions with a live answer, a "what if" slider, the choice to pay the first interest or add it to the loan, a chart and table of every payment, and how to use the money. The first page's button and the examples open it.
- **Why this way:** The loan is worked out on the phone by our own `buildPlan()`, so the sliders answer at once. The answers stay in `sessionStorage`, not in the web address, so nobody sees them in a shared link.
- **Files:** app/report/page.js, app/globals.css, components/report/, components/payments/, components/start/, components/home/LoanPlanner.jsx, components/bridge/LoanBridge.jsx, messages/en/screens.json, docs/prd/screens.md
- **Tested:** 101 of 102 tests pass, lint is clean and the app builds. Looked at 360 and 1366 wide. The last payment leaves ₹0 in both interest choices. The test that fails needs the 17 new lines in Hindi and Gujarati.
- **Affects others:** Apurva, 17 new lines in screens.json need Hindi and Gujarati. Jeet, the scheme comparison, chat button and PDF button can be added in components/report/LoanReport.jsx.
- **Not done:** No scheme comparison or "Your area" yet. The report does not use `/api/report`. Not opened on a real phone.

## 17 Dec, 12:35 pm: Draft Hindi and Gujarati for the report
- **What:** The 17 new report lines now have draft Hindi and Gujarati.
- **Why this way:** They reuse the words in docs/WORDS.md, and the buttons fit both men and women.
- **Files:** messages/hi/screens.json, messages/gu/screens.json
- **Tested:** All 102 tests pass. Looked at the report in both languages at 360 wide.
- **Affects others:** Apurva, these are in your files. A fluent speaker must check the lines from `calculated` to `budget_too_small`.
- **Not done:** No fluent speaker has read them yet.

## 17 Dec, 12:50 pm: Menu, "Your area" and six businesses
- **What:** A menu on every page. A new "Your area" page with a village map, the nearest villages and tips. Users can also choose flour mill, repairs, or type their own business. "How it works" no longer repeats the first page, and schemes have their own page.
- **Why this way:** The map uses our own village list, so it needs no map service. Tips come from Apurva's ready-made guide, so they work without the AI.
- **Files:** components/Header.jsx, components/area/, components/report/ReportFrame.jsx, components/start/, components/home/, app/report/area/, app/schemes/, app/about/, lib/finance/, supabase/schema.sql, docs/CONTRACTS.md, docs/PRD.md, docs/prd/screens.md, messages/en/screens.json
- **Tested:** 108 of 109 tests pass, lint is clean and the app builds. Looked at 360 and 1366 wide. The test that fails needs 7 new lines in Hindi and Gujarati.
- **Affects others:** `category` now also allows mill, repair and other, as agreed on 17 Dec. Apurva, /api/report and the tips need the three new ones. Jeet, repair has no `activity`, because PMEGP has its own limit for services. Shivam, mill and repair need map tags.
- **Not done:** People and similar shops are empty until the data is ready. Schemes still show one example. Not opened on a real phone.

## 17 Dec, 1:20 pm: Real schemes, money split by business, full report
- **What:** `/schemes` now uses the user's own savings and business. "How to use the money" is different for each business. A new "Full report" page puts everything together. "How it works" is shorter, without the loan bridge. All new lines have draft Hindi and Gujarati.
- **Why this way:** Schemes and the report share one component, so they can never disagree. The money shares come from official sample reports by KVIC and NABARD. For a kirana shop we found none, so we show the limit in the PMEGP rules and say so.
- **Files:** components/schemes/, components/report/, components/home/, components/area/AreaReport.jsx, components/Header.jsx, components/start/answers.js, components/art/drawings.js, app/schemes/, app/report/full/, lib/finance/budget-examples.js, messages/, docs/prd/screens.md
- **Tested:** 149 of 150 tests pass, lint is clean and the app builds. Looked at 360 and 1000 to 1366 wide, and at the report in all three languages. NSFDC, PMEGP and Bank of Maharashtra pages were read on 17 Dec and match our rules.
- **Affects others:** Jeet, this branch holds an exact copy of your `lib/schemes/` and compare route. Please merge your pull request first. Your test that refuses `category: 'other'` fails, because we now allow it. Repairs need an `activity` for services. Until then `components/schemes/compareFor.js` handles it. In `lib/schemes/compare.js`, import `buildSchedule` from `@/lib/finance/schedule.js`, so phones do not download zod. Apurva, a fluent speaker must check the new lines, and three businesses have no tips.
- **Not done:** The SBI site did not open for us, so the Mudra terms come from a search result. Someone must open SBI's page. The NABARD amounts also come from a search result. Nobody has confirmed that PMEGP applications are open. No PDF button yet. Not opened on a real phone.

## 17 Dec, 1:18 pm: Step buttons between pages
- **What:** "Back" and "Next" buttons at the bottom of the loan planner, your area, schemes and full report pages, with "Step 2 of 5".
- **Why this way:** The order is one list in one component, so a new step is one new line.
- **Files:** components/StepButtons.jsx, components/StepButtons.module.css, components/report/, components/area/AreaReport.jsx, components/schemes/Schemes.jsx, messages/, docs/prd/screens.md
- **Tested:** Pressed every Next button from the loan planner to the full report, and one Back button, at 360 wide. Buttons are 54px tall. 149 of 150 tests pass, and the one that fails is Jeet's test from the entry above.
- **Affects others:** Apurva, `step_of` now says "Step" instead of "Question" in all three languages. Please check it.
- **Not done:** Not opened on a real phone.

## 17 Dec, 1:25 pm: Step bar from the first page to the full report
- **What:** The "Back" and "Next" buttons are now in a bar that stays at the bottom of the screen. It starts on the first page with "Step 1 of 5".
- **Why this way:** The buttons were at the end of long pages, so nobody saw them. On the first page, "Next" replaces "Check if I can repay", so every page works the same way.
- **Files:** components/StepButtons.jsx, components/StepButtons.module.css, components/start/, components/area/, components/report/, components/schemes/Schemes.jsx, messages/, docs/prd/screens.md
- **Also fixed:** The live "Your area" page crashed. The ready-made tips changed their shape in pull request 19, and our page still read the old one. `components/area/tip-lists.js` reads the new shape, and its test fails if the shape changes again.
- **Tested:** Went from the first page to the full report and back at 360 wide with all three examples, on top of the newest main. With no village or business, "Next" asks for it. 162 of 164 tests pass and the app builds. One failing test is Jeet's `category: 'other'`. The other is `chat.json`, which has 74 lines in Hindi and Gujarati but none in English.
- **Affects others:** Jeet, please place the chat button above this bar, which is 93px tall on a phone. Your English `chat.json` is not merged yet, so the language test fails on main. Apurva, `make_plan` is gone from all three languages.
- **Not done:** Not opened on a real phone.

## 17 Dec, 2:21 pm: Chat button on every step
- **What:** Jeet's chat button is now on the first page, the loan planner, your area, schemes and the full report. `reportForChat(answers)` gathers the loan plan, scheme comparison, answers and place for it.
- **Why this way:** Every page gives the chat the same data from one function, with the same calculations as the screen. The village may be missing, because "Schemes" works without one. On the first page there is no report yet, so the chat explains our words.
- **Files:** components/report/reportForChat.js and its test, components/report/ReportFrame.jsx, components/schemes/Schemes.jsx, components/start/Questions.jsx, app/globals.css, messages/hi/chat.json, messages/gu/chat.json
- **Tested:** All 313 tests pass, lint is clean and the app builds. Opened the chat and pressed all six ready questions on the five pages, at 360 and 1366 wide, in all three languages. The button is 15px or more above the step bar.
- **Affects others:** Apurva, please check three draft lines in Hindi and Gujarati: `fact_business_mill`, `fact_business_repair` and `fact_business_other`. Also, `/api/report` allows `trade`, but the contract says `sell`.
- **Not done:** Real AI answers were not tried here, because there is no Gemini key on this computer. The chat always compares schemes at 12% bank interest, even if the user moves the slider. Not opened on a real phone.

## 17 Dec, 2:32 pm: New look for the chat
- **What:** The chat button is now a wide "Need help?" button with our bridge in a speech bubble. The window has a green top bar, pictures on the ready questions, and dots while the answer loads. Pressing outside the window closes it.
- **Why this way:** The plain "Chat" circle was easy to miss. On a phone the button is shorter, so it covers less of the page.
- **Files:** components/chat/, messages/en/chat.json, messages/hi/chat.json, messages/gu/chat.json
- **Tested:** Not tested yet.
- **Affects others:** Jeet, this changes your `components/chat/`, only the look and the press outside to close. Apurva, please check three draft lines in Hindi and Gujarati: `open`, `open_more` and `helper`.
- **Not done:** Not opened on a real phone.

## 17 Dec, 6:52 pm: Save as PDF and examples in the app
- **What:** The full report has Jeet's "Save as PDF" button at the top. The menu on every page has "See an example", which opens Jeet's examples page.
- **Why this way:** Both were already built, but no page led to them. The words were already in all three languages, so there is no new text.
- **Files:** components/report/FullReport.jsx, components/report/Report.module.css, components/Header.jsx
- **Tested:** Not tested yet.
- **Affects others:** Jeet, `app/print.css` makes every background clear, so the coloured bars in the report will probably be missing from the PDF.
- **Not done:** The PDF was not checked on a computer or a real phone.

## 17 Dec, 7:40 pm: Fixes found on the live site
- **What:** "Use my location" finds the nearest village on the phone again. Shop names on the map can no longer run code. "No shops on the map" shows only when the count is 0, and "Not available yet" when we do not know. The chat now knows the map's shop count. "(sending)" is now "Getting AI advice…".
- **Why this way:** The screen promises "Your location stays on this phone", but the place was sent to our server. The server also found the wrong village or none in all 10 places we tried. The map and the chat share one request, so they show the same count.
- **Files:** components/area/, components/start/VillageStep.jsx, components/report/ReportFrame.jsx, components/report/reportForChat.js and its test, components/schemes/Schemes.jsx, messages/en/screens.json, messages/hi/screens.json, messages/gu/screens.json
- **Tested:** 366 tests pass and 23 are skipped, lint is clean and the app builds. On screen with a pretend database: a village near Chhota Udaipur, a place in Mumbai, a refused location, 3 shops, a failing database, and a shop name with code in it.
- **Affects others:** Shivam, the server still saves places from OpenStreetMap searches in `villages`. Apurva, please check the draft line `tips_loading` in Hindi and Gujarati.
- **Not done:** "Use my location" knows only our 1,410 villages. Not checked on the live site or a real phone.

## 17 Dec, 7:51 pm: Fixes for AI advice, voice and village search
- **What:** AI advice with a lost number is rejected and asked again. Our code now writes the money, customers and competition lines. The user's own shop count is no longer called a map count. An unknown village gives an error, not "Por". Voice finds the right business, ignores the loan amount, and asks the user to choose when it is not sure of the village. Village search no longer saves places from other services.
- **Why this way:** On the live site the AI wrote "You need own money and a loan amount" and said that some people already sell pickles. Lines about money and the place must come from our code. Places saved by a search were later offered as the nearest village.
- **Files:** lib/advice/, app/api/report/route.js, app/api/villages/route.js, components/start/VoiceFill.jsx, messages/en/advice.json, messages/hi/advice.json, messages/gu/advice.json
- **Tested:** 390 tests pass and 23 are skipped, lint is clean and the app builds. On screen, three pretend sentences gave the right message.
- **Affects others:** Apurva, this changes your `lib/advice/`, `app/api/report/` and `advice.json`. Please check the draft lines `voice_nothing`, `voice_pick_village` and `OWN_COUNT_LINES` in Hindi and Gujarati. Shivam, this changes your `app/api/villages/`.
- **Not done:** Not tried with the real AI, because there is no Gemini key on this computer. The AI can still invent something in the other lines; only its instructions stop that. Without AI, voice cannot find a village said in Hindi or Gujarati.

## 17 Dec, 8:24 pm: Fixes for voice and shop counts after PR 36
- **What:** Voice no longer reads "poor" or "power" as the village Por, and no longer opens the report by itself. Without AI, the spoken sentence is no longer kept as the business name. "Phone shop" and "one shop" are not counted as similar shops. When the map finds 0 shops, the report says the count is missing and uses the user's own count. The read-aloud voice stops when the user leaves the page.
- **Why this way:** "I am poor and want a dairy" opened a report for Por with savings the person never said. A spoken sentence can hold a name, and we promise not to collect names.
- **Files:** lib/advice/voice.js and its test, lib/advice/report-shops.test.js, app/api/report/route.js, components/start/VoiceFill.jsx, components/area/Tips.jsx, messages/en/advice.json, messages/hi/advice.json, messages/gu/advice.json, work/APURVA.md
- **Tested:** 403 tests pass and 23 are skipped, lint is clean and the app builds. On screen, two pretend sentences gave the right answers and stayed on the page.
- **Affects others:** Apurva, this changes your voice and report code. Task 9 is open again, because it needs a fluent speaker. Please check the draft line `voice_shops` in Hindi and Gujarati.
- **Not done:** Not tried with a real microphone, the real AI or the sound of the Listen button. Without AI, the user types the name of an "other" business.

## 17 Dec, 8:36 pm: Spoken village, make or sell, and the PDF edge
- **What:** Voice now fills towns such as Vadodara, Padra and Savli. When several places have the spoken name, the name goes in the search box and the user picks one. "Will you make or stitch things?" shows only for tailoring. The right border of the cards is no longer cut off in the PDF.
- **Why this way:** The AI was asked only for a village, so it gave nothing for Vadodara. We no longer ask what an "other" business does, so it gets the lower PMEGP money limits, like repairs, and we never promise too much.
- **Files:** components/start/, components/schemes/compareFor.js and its test, app/api/report/route.js, app/print.css, lib/advice/voice.js and its test, lib/chat/index.test.js
- **Tested:** 413 tests pass and 23 are skipped, lint is clean and the app builds. On screen: pretend sentences with Vadodara, Padra, Itola and Rampura, and all six businesses. The full report was printed to a PDF and checked.
- **Affects others:** Jeet, this changes your `app/print.css` and one test in `lib/chat/`. For "other", the chat no longer compares schemes, as with repairs. Apurva, this changes your voice and report code.
- **Not done:** Not tried with a real microphone or the real AI.

## 17 Dec, 8:59 pm: Gujarati voice and phones that cannot listen
- **What:** Our own code now reads village names said in Gujarati and Hindi, so they are filled even when the AI is busy. The AI is asked a second time after a quick failure. When the mic fails, the user sees the reason and a box to write the same sentence. On Android the mic stops at the first pause.
- **Why this way:** On the live site the AI failed on 3 of 13 Gujarati sentences, and our list has only English spellings. Every mic error was hidden, so the button looked broken.
- **Files:** lib/advice/placeNames.js and its test, lib/advice/voice.js, components/start/speech.js and its test, components/start/VoiceFill.jsx, components/start/VoiceFill.module.css, messages/en/advice.json, messages/hi/advice.json, messages/gu/advice.json
- **Tested:** 446 tests pass and 23 are skipped, lint is clean and the app builds. On a phone-size screen in Gujarati, without AI: two sentences filled the right village, and three pretend mic errors each showed a message and the box.
- **Affects others:** Apurva, this changes your voice code. Please check the draft lines `voice_blocked`, `voice_failed`, `voice_silent`, `voice_write` and `voice_fill` in Hindi and Gujarati.
- **Not done:** Not tried on a real phone or with a real microphone. When two names sound the same, the village stays empty.

## 17 Dec, 10:20 pm: My location shows Chhani and Undera, not Bajwa
- **What:** 37 towns and city areas, such as Chhani, Undera, Gotri and Vadodara, can now be chosen, searched and spoken. "Use my location" asks for an exact position and shows the 4 nearest places with their distance. The user taps theirs. If the position is rough, the screen says so.
- **Why this way:** Our census list has no Chhani or Undera, so the nearest place it knew was Bajwa. Near a border the nearest centre can be the wrong village, so the user decides. The position still never leaves the phone. Counts of villages nearby still use only the census list.
- **Files:** data/places_vadodara.csv, components/home/villages.js and its test, components/start/, app/page.js, app/api/villages/route.js, app/api/report/route.js, lib/advice/voice.js, lib/advice/placeNames.test.js, messages/en/screens.json, messages/hi/screens.json, messages/gu/screens.json, README.md
- **Tested:** 469 tests pass and 23 are skipped, lint is clean and the app builds. On a phone-size screen with pretend positions: Chhani, Undera, a rough position, location refused, and Ahmedabad.
- **Affects others:** Shivam, this adds a file in `data/` and changes `/api/villages`. It also does what your unmerged commit 2975bd6 does. Apurva, this changes your voice code. Please check the draft lines `location_choose`, `location_rough` and `km_away` in Hindi and Gujarati.
- **Not done:** Not tried with real GPS. Some areas have no marker on the map, so a landmark there is used, named in the column `found_by`. Areas we could not find, such as Koyali and Vemali, are still missing.

## 17 Dec, 10:45 pm: All shops around a place, not only the first 500
- **What:** `/api/shops` now reads every saved shop, school, market and clinic in the area, page by page. Before, it stopped at 500. The map draws small dots when there are many, and no longer draws one "market hub" over the whole city.
- **Why this way:** The database gave shops from south to north, so in Vadodara the first 500 ended before Chhani. The screen said 0 shops within 5 km, which was wrong. If a page fails, we show "Not available", because a part of the shops would look like a real count.
- **Files:** lib/geo/shopsInBox.js and its test, app/api/shops/route.js and its test, components/area/VillageMap.jsx
- **Tested:** 475 tests pass and 23 are skipped, lint is clean and the app builds. With 2,398 real places copied from the live app, Chhani has 117 kirana shops within 5 km and 602 within 10 km. The map was checked on a computer and a phone size.
- **Affects others:** Shivam, this changes your `/api/shops` and adds a file in `lib/geo/`. Shop counts in and near the city will go up everywhere, also in the report.
- **Not done:** Not tried with the real database. The real counts can be a little higher, because the copied places may miss some.

## 18 Dec, 12:00 pm: Listen button on the full report
- **What:** The full report now shows Jeet's Listen button next to Save as PDF. It reads out the daily sales target, the loan to ask for and, when needed, the safer amount.
- **Why this way:** Jeet built the button in `components/extras/`, but no page used it. The report page is mine, so I added it there. It gets a lighter outline look so Save as PDF stays the main button.
- **Files:** components/report/FullReport.jsx, components/report/Report.module.css
- **Tested:** 485 tests pass and 23 are skipped, lint is clean and the app builds.
- **Affects others:** Jeet, your `ReadAloud` is now on screen. It hides itself when the phone has no voice for the chosen language.
- **Not done:** Not heard on a real phone yet. Not checked how it looks in the browser.

## 18 Dec, 12:40 pm: Clear Gujarati voice, and the Listen button in Gujarati
- **What:** Gujarati now uses a Gujarati voice when the phone has one. If not, a Hindi voice reads it, after each Gujarati letter is changed to the same Hindi letter. An English voice never reads Hindi or Gujarati. The clearer "Natural", "Online" and "Google" voices come first.
- **Why this way:** Most computers have no Gujarati voice. The area tips then fell back to an English voice, which gave an English tone. The report button looked only for a Gujarati voice, so it hid. The two scripts sit 0x180 apart in Unicode, so the change is one subtraction per letter, with no new package.
- **Files:** components/language/voice.js and its test, components/area/Tips.jsx, components/extras/ReadAloud.jsx and its test
- **Tested:** 492 tests pass and 23 are skipped, lint is clean. In the browser in Gujarati: with only English voices both Listen buttons hide; with a pretend Hindi voice both show and send Hindi letters to it.
- **Affects others:** Jeet, I changed your `ReadAloud.jsx` and its test (Prince agreed). It now uses `chooseSpeech` from `components/language/voice.js`. Apurva, `pickVoice` in `lib/advice/speech.js` is no longer used by these two buttons.
- **Not done:** Not heard on a real phone. A Hindi voice still gives a Hindi accent to Gujarati words.
