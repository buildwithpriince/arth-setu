# Advice and languages (Apurva)

**Your job:** turn facts into clear advice in three languages, and prove the AI can't make up numbers. Judges will push hardest here.

## The idea: fill in the blanks
The AI never writes a digit. It writes this:

> You can apply for up to {{loan_amount}}.

Our code checks the text, then fills in the real value. It works like `printf`: the AI writes the format string and our code supplies the arguments.

## Flow of `POST /api/report`
1. Check the input with `zod`.
2. Call `buildPlan()`, `compareSchemes()` and `buildLocation()`. Use the sample JSON until they are merged. For `project_cost`, pass the plan's result. Use `special_group: false` and a 12% bank rate.
3. Build **facts**: blank names and formatted values. Leave out missing ones.
4. Ask Gemini for JSON in our fixed shape.
5. **Check it.** A failure means one retry, then ready-made advice.
6. Fill the blanks, save the report (Tier 2) and return it.

If saving fails, still return the report, with `report_id: null`.

## Files
```
lib/advice/
  shape.js        zod shape of the advice
  facts.js        blanks and values (₹9,00,000)
  prompt.js       builds the prompt
  gemini.js       the only file that talks to Gemini
  check.js        checks the AI's output
  ready-made.js   advice for 3 businesses × 3 languages
  index.js        buildReport(), buildFacts(), checkText(), fillBlanks()
  *.test.js
```

**Jeet's chatbot reuses `facts.js`, `check.js` and `gemini.js`.** Merge the first two tonight. Until `gemini.js` is merged, Jeet uses a fake.

## Checks
Reject the advice if:
1. It doesn't match the zod shape.
2. Any text outside a blank has a digit. Use `/\p{Nd}/u`, which also catches Hindi (९) and Gujarati (૯) digits. `\d` does not in JavaScript.
3. A blank isn't in the facts.
4. A list is empty or has more than 4 items.
5. It uses a banned word from `docs/WORDS.md`.

**Known gap:** the AI could write "nine lakh" in words. The prompt forbids it, and check 5 includes lakh, लाख and લાખ. Tell judges about this limit before they find it.

## The prompt must say
- You are a friendly local business adviser talking to a first-time owner.
- Here are the facts, how sure we are of each, and the blanks you may use.
- Write in the chosen language. Short sentences. Words a 12-year-old knows. Use the words in our list.
- Never write a number, in digits or in words.
- If a fact is missing, say how the user can find out locally.
- If repayment is `tight` or `not_affordable`, say so first, kindly and clearly.
- Fit the advice to this business, its seasons and this budget. Nothing general like "work hard".
- Don't state local facts that aren't in the list. Suggest them as things to check.

## Gemini setup
- Make a key in Google AI Studio. Put `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env.local`.
- Use a current stable **Flash** model, with its exact name from the AI Studio model list.
- Google has changed how JSON output is requested, so make the agent open https://ai.google.dev/gemini-api/docs/structured-output before writing `gemini.js`.
- Stop waiting after 20 seconds. Add `export const maxDuration = 60` to the route, so Vercel allows time for one retry.
- Free limits apply per project, so extra keys in one project don't help.

You can test prompts in AI Studio, but put the final code in this repo through Antigravity.

## Languages
- Each language has a folder with three files: `screens.json`, `chat.json` and `advice.json`. Prince writes `messages/en/screens.json` and Jeet writes `messages/en/chat.json`. You write `messages/en/advice.json` and all of `messages/hi/` and `messages/gu/`. Three small files per language avoid merge conflicts.
- The report is generated **in** the chosen language, not translated afterwards.
- Start from `docs/WORDS.md`. A fluent speaker must read every Hindi and Gujarati screen aloud before Friday. If it sounds like a bank letter, rewrite it.
- Add a test that each file has the same keys in all three languages. While a translation is missing, show the English text.

## Saved reports (Tier 2)
- Save `inputs` and `result` in `reports`. The id is a random UUID, so a link can't be guessed.
- `GET /api/report/[id]` checks the id is a UUID, then returns the report or `404`.
- Anyone with the link can open it. Say so next to the Share button.

## Build order
**Ready-made advice first.** Then the app always works, and Prince has real data for the report page.

## Tests
- A digit is rejected in all three scripts.
- An unknown blank is rejected.
- Gemini failing returns `ready_made` with status 200.
- No `{{` is left in any final report.
- Ready-made advice works for all 9 business and language pairs.

Tests use a fake Gemini function, so they run offline and cost nothing.

## Be ready to explain
- How do you stop the AI making things up? What can still go wrong?
- Why not RAG or your own model?
- What happens when Gemini is down? Show it live with a wrong key.
- Add a new section to the advice live.
