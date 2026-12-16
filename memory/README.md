# Team memory

This folder records what each person built and why. Read it to catch up, and before judging.

| File | Who edits it |
|---|---|
| `prince.md`, `jeet.md`, `shivam.md`, `apurva.md` | Only that person |
| `decisions.md` | Prince, after the team agrees |
| `../MEMORY.md` | Nobody. The script creates it |

**Why not one shared file?** Four people adding to the end of the same file would cause a merge conflict almost every time.

## Entry format
Add one entry per pull request, in the same branch as the code. Keep it under 10 lines.

```markdown
## 17 Dec, 11:30 am: Sales calculator
- **What:** Works out the sales needed per month and per day.
- **Why this way:** Kept apart from the loan code so each can be tested alone.
- **Files:** lib/finance/sales.js, lib/finance/sales.test.js
- **Tested:** 6 tests pass, including zero fixed costs.
- **Affects others:** Jeet's chatbot can now use `sales_target`.
- **Not done:** Doesn't handle seasonal sales.
```

The AI may draft it, but correct it yourself. If you can't explain a line, don't merge yet. Never write keys or passwords here.

## See everyone's work
```bash
git switch main
git pull
node scripts/build-memory.mjs
```
Then open `MEMORY.md`. It shows only work that has been **merged**. For work in progress, look at the open pull requests on GitHub.

`MEMORY.md` isn't saved to GitHub while you build. Before submitting, Prince runs `node scripts/build-memory.mjs`, then `git add -f MEMORY.md`, and adds it through a pull request.
