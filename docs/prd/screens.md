# Screens (Prince, with extras by Jeet)

**Your job:** make it usable by someone who has never filled in an online form, and memorable to a judge in 10 seconds.

## Design: like a printed bank passbook
The team agreed this look on 17 Dec. The page is being rebuilt as three screens: questions on `/`, then a report with two tabs, "Your loan" and "Your area".

The home page looks like a full product and shows every feature. The detail is inside the report. The pictures are parts of the app: a village street you can tap and a map of real villages.

| Part | Choice |
|---|---|
| Page | Cream paper `#F5F2EB`, with `#FFFDF9` cards and `#E8E2D5` bands |
| Main colour | Green `#14532D` for buttons and headings that act as links |
| Text | `#18181B`, and `#57534E` for small notes |
| Lines and corners | Thin `#D6D0C4` lines. Corners are 6px at most, set once as `--corner` |
| Highlight | Yellow `#F2B233`, for interest and the chosen tab |
| Good / tight / bad | Green, amber and red, each on a light tint, always with a word and icon |
| Letters | Bricolage Grotesque for all English text, kept inside our app. The phone's own letters for Hindi and Gujarati |

Avoid purple gradients, glass cards, robot icons and emoji.

### Made for low-cost phones
- The kite is a small drawing in code. No photos, video or animation library.
- Only `transform` moves, and only after a tap. Nothing moves in a loop.
- No blur, shadows or gradients, because they are slow to draw.
- Only one downloaded font, for English, about 59 KB with the rupee sign. The Hindi and Gujarati ones we tried were 257 KB and 159 KB, and phones already have good letters for both.
- If the user's phone asks for less motion, nothing moves.

## Screens
**Menu.** A green bar on every page: Check my business, Loan planner, Your area, Schemes, Full report and How it works. When your page works, add it to `MENU` in `components/Header.jsx`.

**Step buttons.** A bar that stays at the bottom of the screen leads from the first page to the full report, with "Back", "Step 2 of 5" and "Next". On the first page, "Next" checks the answers before it opens the loan planner. The order is the `STEPS` list in `components/StepButtons.jsx`.

**1. How it works** (`/about`). Four steps, a village street with the three example shops, and what you get. When your page works, add a line for it to `PAGES` in `components/home/Home.jsx`.

**Schemes** (`/schemes`). Jeet's comparison for the user's own savings and business. Both can be changed there, and they change in the loan planner too. The special group answer lives only on the open page.

**2. Examples** (`/examples`, built by Jeet). Three cards from `data/demo-cases.json`. One tap fills in everything and opens the report.

| Example | Business | Should show |
|---|---|---|
| Savita | Dairy in Por | Comfortable |
| Ramesh | Kirana shop in Itola | Tight |
| Farida | Tailoring in Vaghodia | Not affordable, with a safer amount |

Label them "Example. Not a real person." Their inputs are invented, but the report runs through the real code. Call it "Try an example", not a "demo account", because there is no account.

**3. First page** (`/`), all on one page, with the loan sheet beside it on a laptop and below it on a phone:
1. Your village: search our list, tap one of four villages, or use the phone's location
2. Your business: dairy, kirana, tailoring, flour mill, repairs or "other". For "other", users type their own, and it stays on the phone. For textiles and "other", also ask: "Will you make or stitch things?" Similar shops nearby are optional. Empty means "I don't know", which is `null` and never 0
3. Your savings: a number box, a slider and four quick amounts

The loan sheet changes while typing. "Next: Loan planner" opens the report. **Try an example** in the header fills in everything from `data/demo-cases.json`.

**4. Report** (`/report`, and `/report/[id]` for saved ones).

The "Your loan" part is built. It shows the main numbers, the sales questions with a live answer and a slider, the choice to pay the first interest or add it to the loan, a chart and table of every payment, and how to use the money. It uses our own loan code on the phone. How to use the money changes with the business. The shares come from official sample reports in `lib/finance/budget-examples.js`.

"Your area" (`/report/area`) is built. It shows a map of the real villages within 5 and 10 km, the nearest five, and Apurva's ready-made tips. People and similar shops show "Not available yet" until Shivam's data is ready. Only dairy, kirana and tailoring have tips.

**Full report** (`/report/full`) puts everything on one page to show the bank or agency. Prices and people are still missing.

The full list, most important first:
1. **Can you repay it?** Comfortable, tight or too much
2. Sales you need per day, next to what you expect
3. Loan: total cost, loan, your money. "You can borrow X. A safer amount is Y", only when Y is lower
4. Payment timeline. Interest-only quarters look different. Full table behind a button
5. Compare schemes: three cards side by side, stacked on a phone. Show money needed now, payment, total paid, and what to check. The bank rate and the special group question can be changed here
6. Your area: people, similar shops, prices
7. Chances, strengths and weaknesses, risks, next steps
8. Where the numbers come from

The chat button sits at the bottom right. It is Jeet's component: place `<ChatButton report={report} />` on the report page, and `<ChatButton report={null} />` on the home page. Use `<SavePdf />` and `<ReadAloud />` at the top of the report. Until they are merged, leave them out.

Every fact has a small label: Measured, Partial, You told us, Estimate or Not available.

## Server and client components
In the App Router, components run on the **server** unless the file starts with `'use client'`. Questions and the calculator need clicks and typing, so they are client components. Keep the rest as server components where you can.

The first page and the report share the answers through `components/start/useAnswers.js`. It keeps them in `sessionStorage`, on the phone only, until the tab closes. No state library.

## Rules
- Build against `contracts/report.response.json` until the real one is merged.
- No text inside components. It comes from `messages/`. You write `messages/en/screens.json`, and Apurva translates it.
- Use only the words in `docs/WORDS.md`.
- Format rupees with `Intl.NumberFormat('en-IN')`.
- Show four states: loading, error with retry, empty search, and success.
- The report takes several seconds. Show what is happening: "Checking your area… Working out your loan… Writing your advice…"
- Body text at least 18px, buttons at least 48px tall, visible keyboard focus.
- Test at 360px wide before every pull request.

## Save as PDF (Jeet, Tier 2)
The button calls `window.print()`, and the user picks **Save as PDF**. Write an `@media print` style sheet: A4, no buttons, full payment table, no row split across pages.

**Why not a PDF library?** Hindi and Gujarati letters join and change shape. Many JavaScript PDF libraries break them, while the browser already draws them correctly. Test on Android Chrome early.

## Read aloud (Jeet, Tier 2)
Use the browser's `speechSynthesis`. Gujarati voices are missing on many devices, so check `getVoices()` and hide the button if there is none.

## Be ready to explain
- Server component or client component: what's the difference, and why is this one a client component?
- What are state and props? What causes a re-render?
- What happens between pressing the button and seeing the report?
- Move a report section or add a question live.
