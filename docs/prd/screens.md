# Screens (Prince, with extras by Jeet)

**Your job:** make it usable by someone who has never filled in an online form, and memorable to a judge in 10 seconds.

## Design: like a printed bank passbook
The team agreed this look on 17 Dec. The page is being rebuilt as three screens: questions on `/`, then a report with two tabs, "Your loan" and "Your area". The home page described below moves to `/about`.

The home page looks like a full product and shows every feature. The detail is inside the report. The pictures are parts of the app: a village street you can tap, a loan bridge ("Setu" means bridge) with one pillar for each payment, and a map of real villages.

| Part | Choice |
|---|---|
| Page | Cream paper `#F5F2EB`, with `#FFFDF9` cards and `#E8E2D5` bands |
| Main colour | Green `#14532D` for buttons and headings that act as links |
| Text | `#18181B`, and `#57534E` for small notes |
| Lines and corners | Thin `#D6D0C4` lines. Corners are 6px at most, set once as `--corner` |
| Highlight | Yellow `#F2B233`, for interest and the chosen tab |
| Good / tight / bad | Green, amber and red, each on a light tint, always with a word and icon |
| Letters | Newsreader for English headings and Plus Jakarta Sans for other English text, both kept inside our app. The phone's own letters for Hindi and Gujarati |

Avoid purple gradients, glass cards, robot icons and emoji.

### Made for low-cost phones
- The kite is a small drawing in code. No photos, video or animation library.
- Only `transform` moves, and only after a tap. Nothing moves in a loop.
- No blur, shadows or gradients, because they are slow to draw.
- Only two downloaded fonts, for English, about 71 KB together with the rupee sign. The Hindi and Gujarati ones we tried were 257 KB and 159 KB, and phones already have good letters for both.
- If the user's phone asks for less motion, nothing moves.

## Screens
**1. Home** (`/`). What ArthSetu does, a village street with the three example shops, all features, four steps, the loan planner with the bridge, the scheme table and the village map. A feature without a link in `components/home/Home.jsx` shows "Coming soon". Add its link when it works.

**2. Examples** (`/examples`, built by Jeet). Three cards from `data/demo-cases.json`. One tap fills in everything and opens the report.

| Example | Business | Should show |
|---|---|---|
| Savita | Dairy in Por | Comfortable |
| Ramesh | Kirana shop in Itola | Tight |
| Farida | Tailoring in Vaghodia | Not affordable, with a safer amount |

Label them "Example. Not a real person." Their inputs are invented, but the report runs through the real code. Call it "Try an example", not a "demo account", because there is no account.

**3. Questions** (`/start`), one per screen, with progress and a back button:
1. Your village
2. Your business. For textiles, also ask: "Will you make or stitch things, or only buy and sell?"
3. Your savings
4. Similar shops nearby: a number box and a large **I don't know** button. It calls `/api/shops` and shows what we found. Use the wording in Task 5 of `place.md`.
5. **Sales calculator:** three inputs and a live answer
   - Out of every ₹100 you sell, how much do you keep? (starts at the usual local rate, if we have it)
   - Fixed costs each month (rent, helper, electricity)
   - How much do you think you will sell in a month?
   - Answer: "To repay this loan, you need to sell about **₹5,175 a day**."

**4. Report** (`/report`, and `/report/[id]` for saved ones), most important first:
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

Keep the answers in `useState` in one parent component on `/start`. No state library.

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
