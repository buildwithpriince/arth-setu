# Apurva: Advice and languages

**To start, open the repo's root folder in Antigravity and paste:**
> Read work/APURVA.md and follow it. I am Apurva. Help me with the first unticked task only. Plan first and wait for my approval.

## Instructions for the AI
- You are helping Apurva. Explain each new idea in plain words before using it.
- First read `AGENTS.md`, `docs/PRD.md`, `docs/CONTRACTS.md`, `docs/WORDS.md` and `docs/prd/advice.md`.
- Edit only Apurva's folders, listed in `AGENTS.md`.
- If someone else's function isn't merged yet, use the sample JSON or a small fake.
- Do one task at a time. When its "Done when" is met, tick it, draft the entry in `memory/apurva.md`, and stop.

## Tasks
All details are in `docs/prd/advice.md`.

### Wednesday
- [x] **1. Gemini key and words.** Make the key in Google AI Studio and share it privately with the team. Read `docs/WORDS.md` aloud and fix anything that sounds like a bank letter. You don't need the base for this.
  **Done when:** Prince has the key and the exact model name, and the word list is checked.
- [x] **2. Facts, blanks and checks.** `facts.js` and `check.js`. **Jeet is waiting for these.**
  **Done when:** digits in all three scripts, unknown blanks and banned words are refused.
- [x] **3. English ready-made advice** for dairy, retail and textiles.
  **Done when:** `/api/report` returns a full report with no AI.

### Thursday
- [x] **4. Gemini.** `gemini.js` and `prompt.js`. Do `askGemini()` first, because Jeet needs it by noon.
  **Done when:** real advice passes the checks, and a wrong key gives ready-made advice.
- [x] **5. Hindi and Gujarati** ready-made advice and `advice.json`.
  **Done when:** all 9 business and language pairs work.
- [x] **6. Translate `screens.json` and `chat.json`** as Prince and Jeet finish them.
  **Done when:** the test shows the same keys in all three languages.
- [ ] **7. Connect** (6 to 8 pm, with everyone). Replace the samples with the real `buildPlan()`, `compareSchemes()` and `buildLocation()`.
  **Done when:** a real village gives a full report in Gujarati.
- [x] **8. Saved reports and share link.**
  **Done when:** a link opens the same report on another phone, and a wrong link gives a clear message.

### Friday
- [ ] **9. Read every screen aloud** in Hindi and Gujarati with a fluent speaker.
  **Done when:** someone outside computer science understands it without help.

## Who is waiting for you
| Person | Needs |
|---|---|
| Jeet | `buildFacts()`, `checkText()` and `fillBlanks()` tonight, `askGemini()` by Thursday noon |
| Prince | Hindi and Gujarati text by Thursday evening |

## You must be able to explain
How the blanks stop made-up numbers, what can still go wrong, and what happens when Gemini is down.
