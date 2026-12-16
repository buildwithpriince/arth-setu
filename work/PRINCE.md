# Prince: Base, money, screens and deployment

**To start, open the repo's root folder in Antigravity and paste:**
> Read work/PRINCE.md and follow it. I am Prince. Help me with the first unticked task only. Plan first and wait for my approval.

## Instructions for the AI
- You are helping Prince. He knows C and C++ well and is learning JavaScript. Explain new ideas by comparing them with C++.
- First read `AGENTS.md`, `docs/PRD.md`, `docs/CONTRACTS.md` and the PRD named in the task.
- Edit only Prince's folders, listed in `AGENTS.md`.
- Do one task at a time. When its "Done when" is met, tick it, draft the entry in `memory/prince.md`, and stop.

## Tasks
### Wednesday
- [x] **1. Base** (by 8:30 pm). `docs/prd/money.md`, Part A. Do the website steps (Supabase, GitHub, Vercel) yourself.
  **Done when:** the live link opens, every API returns its sample JSON, and the other three can clone and run it.
- [x] **2. Loan and scheme.** `money.md`, Part B, steps 1 to 4.
  **Done when:** scheme, loan and own money match all cases in `contracts/finance-test-cases.json`.
- [x] **3. Payment table.** `money.md`, Part B, steps 5 to 8. **Jeet is waiting for `buildSchedule()`.**
  **Done when:** all eight cases pass completely and every table ends at 0.

### Thursday
- [x] **4. Sales calculator.** `money.md`, Part C.
  **Done when:** the three examples in the table match.
- [ ] **5. Cover and language switch.** `docs/prd/screens.md`.
  **Done when:** it works at 360px wide in three languages.
- [ ] **6. Questions.** `screens.md`, screen 3. **Aim for 2 pm.**
  **Done when:** all five steps work with back and skip, and the sales answer changes while typing.
- [ ] **7. Report page.** `screens.md`, screen 4, in the order listed.
  **Done when:** it shows every section from the sample report, with source labels.
- [ ] **8. Connect** (6 to 8 pm, with everyone).
  **Done when:** one real village works from start to finish on the live link.
- [ ] **9. Phone layout and error states.**
  **Done when:** loading, error and empty states all show properly on a phone.

### Friday
- [ ] **10. Final `MEMORY.md`, live check, submit.** `memory/README.md`

## Who is waiting for you
| Person | Needs |
|---|---|
| Everyone | Base, tonight |
| Jeet | `buildSchedule()` tonight, `buildPlan()` on Thursday morning |
| Apurva | `buildPlan()` on Thursday morning |

## If you are behind
You have the most work. At 2 pm on Thursday, if task 6 isn't merged, give the scheme cards to Jeet and the "Your area" section to Shivam. Don't wait until evening.

## You must be able to explain
The payment formula, why money is in whole rupees, server and client components, and what happens between the button and the report.
