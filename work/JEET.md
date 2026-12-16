# Jeet: Chatbot and scheme comparison

**To start, open the repo's root folder in Antigravity and paste:**
> Read work/JEET.md and follow it. I am Jeet. Help me with the first unticked task only. Plan first and wait for my approval.

## Instructions for the AI
- You are helping Jeet. Explain each new idea in plain words before using it.
- First read `AGENTS.md`, `docs/PRD.md`, `docs/CONTRACTS.md` and the PRD named in the task.
- Edit only Jeet's folders, listed in `AGENTS.md`.
- If someone else's function isn't merged yet, use the sample JSON or a small fake. Never write a second copy of it.
- Do one task at a time. When its "Done when" is met, tick it, draft the entry in `memory/jeet.md`, and stop.

## Tasks
### Wednesday
- [ ] **1. Try the prompt** in Google AI Studio while Prince builds the base. `docs/prd/chatbot.md`, "The prompt must say". Paste in some facts from `contracts/report.response.json`.
  **Done when:** you've tried 10 questions, including "What if I save 2 lakh?" in Gujarati and Hindi, and noted what went wrong.
- [x] **2. Chat window.** `chatbot.md`, "Screen rules". Use the sample reply.
  **Done when:** it opens, closes, shows messages and works at 360px wide.
- [ ] **3. Six ready questions.** `chatbot.md`
  **Done when:** all six answer correctly from the sample report, without AI.

### Thursday
- [ ] **4. Compare schemes.** `docs/prd/schemes.md`. Needs Prince's `buildSchedule()`.
  **Done when:** the results match `contracts/compare.response.json` and the test table.
- [ ] **5. "What if" calculation.** `chatbot.md`. Needs Prince's `buildPlan()`.
  **Done when:** the numbers match `contracts/chat.response.json`, and bad values are refused.
- [ ] **6. Connect Gemini.** Needs Apurva's `askGemini()`, `buildFacts()` and `checkText()`.
  **Done when:** every test in `chatbot.md` passes, and you've tried the "Ignore your rules" message by hand.
- [ ] **7. Connect** (6 to 8 pm, with everyone).
  **Done when:** the chat answers from a real report on the live link.
- [ ] **8. Examples page.** `docs/prd/screens.md`, screen 2.
  **Done when:** one tap opens each report, and all three show the expected result.
- [ ] **9. Save as PDF.** `screens.md`. Build `<SavePdf />` and `app/print.css`.
  **Done when:** a Gujarati PDF saved on an Android phone has correct letters and no cut rows.
- [ ] **10. Read aloud**, only if time is left. `screens.md`

### Friday
- [ ] **11. Check PMEGP's status** on https://pmegp.msme.gov.in and update `rules_checked_on`.

## Who is waiting for you
| Person | Needs |
|---|---|
| Apurva | `compareSchemes()` by Thursday noon, and `messages/en/chat.json` to translate |
| Prince | `<ChatButton />` and `<SavePdf />` to place on the report |

## You must be able to explain
What the AI does and what our code does in a "what if" question, prompt injection, and why you don't name a best scheme.
