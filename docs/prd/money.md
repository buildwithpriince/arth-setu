# Base and money (Prince)

**Your job:** set up the repo so nobody waits, then build every calculation. These have exact right answers, so they must be perfect.

## Part A: Base (by 8:30 pm tonight)
Keep it thin. It is a skeleton, not the project.

1. Create the app:
   ```bash
   npx create-next-app@latest udyam-khata --js --app --no-tailwind --eslint --no-src-dir --import-alias "@/*" --use-npm
   cd udyam-khata
   npm install @supabase/supabase-js @upstash/redis @google/genai zod server-only
   npm install -D vitest
   ```
2. Copy everything from this pack into that folder. Let it replace `AGENTS.md`, `README.md` and `.gitignore`.
3. In `package.json`, add `"test": "vitest run"` to `scripts`.
4. Create a Supabase project. Run `supabase/schema.sql` in its SQL editor.
5. `lib/db.js`: one Supabase connection, with `import 'server-only'` on line 1.
6. Add the API folders, including `chat` and `finance/compare`. Each route returns its sample JSON for now. Also create `messages/en/`, `messages/hi/` and `messages/gu/`, each with an empty `screens.json`, `chat.json` and `advice.json` containing `{}`.
7. **Public** GitHub repo, with all four as collaborators. Protect `main`: pull request with one approval. Branch protection needs a public repo on the free plan.
8. Connect the repo to Vercel and add the values from `.env.example`.
9. Share the keys privately, never in GitHub or a public group.

Post "base is ready" in the group with the live link. From then on, stay in your own folders too.

## Part B: The loan
```
lib/finance/
  schemes.js      rules as data
  schedule.js     interest and payments
  plan.js         loan amount and scheme
  sales.js        sales calculator
  index.js        what other parts may use
  *.test.js
```

1. **Project cost** = savings × 10, at most ₹50,00,000.
2. **Scheme** = the first one whose project limit fits. Loop over a list, so a new scheme is one new entry.
3. **Loan** = the smaller of 90% of project cost and the scheme's cap.
4. **Own money** = project cost − loan. If it exceeds the savings, report the extra cash. If it is lower, report the unused savings.
5. **Interest each quarter** = `Math.round(balance * rate / 40000)`. Rates are whole numbers (6.5% is `650`), so this divides by 100 for per cent, 100 for the two decimals and 4 for quarters.
6. **Interest-only quarters.** `pay`: the user pays the interest and the balance stays the same. `capitalise`: the user pays nothing and interest joins the balance.
7. **Payment** for the remaining `n` quarters, where `P` is the balance and `r` the quarterly rate:

   `payment = P × r ÷ (1 − (1 + r)^−n)`, rounded

8. **Table.** Each quarter: interest, then the rest of the payment reduces the balance. The last payment clears whatever is left, so the balance ends at exactly 0.

### Tests that must pass
`contracts/finance-test-cases.json` has eight cases. They match a second version written separately in Python, across about 8,700 inputs. The main ones:

| Savings | Scheme | Loan | Own money | Payment | Last payment | Total interest |
|---|---|---|---|---|---|---|
| 14,000 | micro | 1,25,000 | 15,000 | 12,501 | 12,505 | 14,546 |
| 14,001 | term | 1,26,009 | 14,001 | 6,263 | 6,248 | 41,854 |
| 1,00,000 | term | 9,00,000 | 1,00,000 | 44,729 | 44,740 | 2,98,965 |
| 1,00,000 `capitalise` | term | 9,00,000 | 1,00,000 | 46,536 | 46,548 | 3,09,948 |

**Look at 14,000 and 14,001.** One extra rupee moves the user from a 3-year loan to a 7-year one: the payment halves but the interest nearly triples. Show this to judges.

**Merge `schedule.js` tonight.** Jeet reuses it as `buildSchedule()` for Mudra and PMEGP.

## Part C: Sales calculator
The user enters **profit on every ₹100 sold** and **fixed monthly costs**. Shivam's table gives the usual profit for the area as a starting point, and the user can change it.

- Sales needed per month = (payment ÷ 3 + fixed costs) × 100 ÷ profit per ₹100, rounded up
- **Comfortable** sales: the same, with the payment × 1.25
- Sales per day = monthly ÷ 30 for dairy, ÷ 26 for the others, rounded up
- If expected sales are given:
  - quarterly surplus = expected sales × profit ÷ 100 × 3 − fixed costs × 3
  - ratio = surplus ÷ payment. At least 1.25 is `comfortable`, at least 1 is `tight`, below 1 is `not_affordable`. Compare before rounding.
  - safer loan = the loan whose payment equals surplus ÷ 1.25, rounded down, never above the maximum loan and never below 0
- Running money = one month of stock + three months of fixed costs. One month of stock = monthly sales × (100 − profit) ÷ 100. Use expected sales, or comfortable sales if none are given. The rest is for equipment and setup.

The 1.25, the 26 and 30 days, and the stock and cost months are **our assumptions**. Keep them as named constants.

| Input | Sales per month | Per day | Result | Safer loan |
|---|---|---|---|---|
| Textiles, savings 1,00,000, profit 20, fixed 12,000, expects 1,40,000 | 1,34,549 | 5,175 | 1.07 tight | 7,72,647 |
| Dairy, savings 50,000, profit 30, fixed 8,000, expects 70,000 | 51,517 | 1,718 | 1.74 comfortable | 4,50,000 |
| Textiles, savings 1,50,000, profit 35, fixed 25,000, expects 1,10,000 | 1,35,328 | 5,205 | 0.60 not affordable | 6,51,921 |

## Be ready to explain
- Why store 6.5% as 650? (Decimals like 0.1 aren't exact in JavaScript's number type, the same as `double` in C++.)
- Where does the payment formula come from?
- Add a third scheme live. Change 1.25 to 1.5 live.
