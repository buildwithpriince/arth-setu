# Shivam: Place and market

**To start, open the repo's root folder in Antigravity and paste:**
> Read work/SHIVAM.md and follow it. I am Shivam. Help me with the first unticked task only. Plan first and wait for my approval.

## Instructions for the AI
- You are helping Shivam. Explain each new idea in plain words before using it.
- First read `AGENTS.md`, `docs/PRD.md`, `docs/CONTRACTS.md` and `docs/prd/place.md`.
- Edit only Shivam's folders, listed in `AGENTS.md`.
- Never invent shops, people, prices or profit rates. Missing data stays `null`.
- Do one task at a time. When its "Done when" is met, tick it, draft the entry in `memory/shivam.md`, and stop.

## Tasks
All details are in `docs/prd/place.md`.

### Wednesday
- [ ] **1. People nearby.** Task 1. **Start now. You don't need the base for this.**
  **Done when:** `villages.csv` has people for 1,410 villages and Por looks sensible. If it isn't working by 11 pm, use the backup in Task 1.
- [ ] **2. Import villages** into Supabase. Needs Prince's base.
  **Done when:** the `villages` table has 1,410 rows.
- [ ] **3. Village search.** Task 2.
  **Done when:** "por" finds Por with its block, and strange text like `%` doesn't break it.

### Thursday
- [ ] **4. Distance.** Task 4.
  **Done when:** Por has 16 villages within 5 km and 59 within 10 km, and Itola has 11 and 54.
- [ ] **5. Saved shops.** Task 3.
  **Done when:** the `shops` table is filled from one request, and you know how many shops each business has.
- [ ] **6. findShops and "I don't know".** Tasks 4 and 5, without Redis.
  **Done when:** it returns live results, and the saved copy when `OVERPASS_URL` is wrong.
- [ ] **7. buildLocation.** Joins everything into `contracts/location.response.json`.
  **Done when:** the shape matches and every fact has a source.
- [ ] **8. Visit shops** in the afternoon. Task 6.
  **Done when:** each business has at least one real rate near the city and one in a village, with a source and date.
- [ ] **9. Connect** (6 to 8 pm, with everyone).
  **Done when:** a village you've never searched gives a full report.
- [ ] **10. Redis.** Task 7.
  **Done when:** a repeat search says `cache`, and the app still works with the Redis settings empty.

## Who is waiting for you
| Person | Needs |
|---|---|
| Prince | Village search and `/api/shops` by Thursday noon, for the questions |
| Apurva | `buildLocation()` by Thursday afternoon |

You may also get the "Your area" section of the report at 2 pm on Thursday if Prince is behind.

## You must be able to explain
What happens when Overpass fails, why there is both Redis and Supabase, the distance formula, and how good the population estimate is.
