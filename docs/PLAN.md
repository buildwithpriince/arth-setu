# 3-day plan and team workflow

## Roles
| Person | Part | Work file | Backup for |
|---|---|---|---|
| Prince | Base, money, screens, deployment | `work/PRINCE.md` | Shivam |
| Jeet | Chatbot, scheme comparison, examples, PDF | `work/JEET.md` | Prince |
| Shivam | Place and market | `work/SHIVAM.md` | Apurva |
| Apurva | Advice and languages | `work/APURVA.md` | Jeet |

The backup reviews that person's pull requests and must be able to explain the part.

## Wednesday 16 Dec: everything connects
| Time | Prince | Jeet | Shivam | Apurva |
|---|---|---|---|---|
| Until 8:30 pm | Base and live link | Test the chat prompt in AI Studio | WorldPop file and script | Gemini key, check `WORDS.md` |
| 8:30 to 11:30 pm | Loan and payment table | Chat window, six ready questions | Import villages, search | Facts, checks, English ready-made advice |

**Gate, 11:30 pm:** everyone has merged one pull request, and the live link opens on a phone. `buildSchedule()`, `buildFacts()` and `checkText()` are merged, because Jeet needs them.

## Thursday 17 Dec: all of Tier 1
| Time | Prince | Jeet | Shivam | Apurva |
|---|---|---|---|---|
| Morning | Sales calculator, cover, questions | Compare schemes | Saved shops, findShops | Gemini, full report route |
| Afternoon | Report page | Chatbot with Gemini, "what if" | **Visit shops** for rates and prices | Hindi and Gujarati |
| 6 to 8 pm | **Connect everything together, same room or call** | same | same | same |
| 8 to 11 pm | Phone layout, fixes | Examples, PDF | Redis | Saved reports, translations |

**Check, 2 pm:** Prince has the most work. If the questions aren't merged by 2 pm, Jeet builds the scheme cards on the report page, and Shivam builds the "Your area" section.

**Gate, 8 pm:** one real village works from start to finish. If not, drop Tier 2 and fix only this.

## Friday 18 Dec: prove it
| Time | What |
|---|---|
| Until 11 am | Fix bugs, check PMEGP status, fluent speakers check every screen |
| 11 am | **Code freeze.** Only bug fixes after this |
| 11 am to 1 pm | Slides and demo video |
| 1 to 2:45 pm | Live-change practice and mock judging |
| 2:45 pm | Prince creates and merges the final `MEMORY.md` |
| 3 pm | Final check on the live link, then submit. Move this earlier if your deadline is earlier |

## If you fall behind, cut in this order
1. Read aloud
2. Redis. Say: "Supabase already gives us the backup, so Redis was only for speed"
3. Share links
4. Live Overpass search. Use the saved copy and say so
5. Free-text chat. Keep the six ready questions
6. Live Gemini. Use ready-made advice and say so

Never cut the money tests, source labels, simple words or practice time.

## Git setup (each person, once)
```bash
git config --global user.name "Your Name"
git config --global user.email "the-email-on-your-github-account"
git clone <repo-url>
cd udyam-khata
npm install
```
If the email doesn't match your GitHub account, your work won't appear under your name.

## Git loop (several times a day)
```bash
git switch main
git pull
git switch -c feat/prince-schedule      # your prefix, a new branch per task
# work, test, read the code
npm test
# tick the task in work/ and add your entry in memory/
git add lib/finance work/PRINCE.md memory/prince.md   # your own files
git commit -m "Add quarterly payment table"
git push -u origin feat/prince-schedule
```
Open a pull request, get your backup's approval, then choose **Create a merge commit**. Don't squash, because that turns your commits into one.

- Commit your own work from your own laptop. Never commit for someone else or split work just to raise counts.
- Commit messages say what changed. Not "update" or "fix".
- Only Prince installs packages. Two people changing `package-lock.json` causes painful conflicts.
- If there's a merge conflict, call the other person and solve it together.

## Team memory
Each pull request includes a short entry in your own log in `memory/`. Start each work session with `git pull`, then read what the others added. See `memory/README.md`.

## Merge check: "explain it back"
Check that the memory entry is there and matches the code. Then, before approving, the reviewer picks one function and asks:
1. What does it do, and why is it needed?
2. What happens with a wrong or missing input?
3. Change this one thing now, without AI.

If the author can't, they learn it first. Ten minutes here beats being stuck in front of a judge.

## Tools
- **Antigravity** for all repo code. Open the repo's root folder so it finds `AGENTS.md`.
- **Google AI Studio** for testing prompts only. Its GitHub sync doesn't suit our branches.
- Check the hackathon's rules on AI tools. If judges ask, say honestly how you used them.
