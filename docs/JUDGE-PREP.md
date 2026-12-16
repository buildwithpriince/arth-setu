# Judge and mentor preparation

Don't memorise these. Understand them, then say them in your own words.

## 30-second pitch
"With ₹1 lakh of savings, you can apply for a ₹9 lakh loan. Nobody tells you that a shop keeping ₹20 from every ₹100, with ₹12,000 of monthly costs, must then sell about ₹5,200 every day to repay it. UdyamKhata does, in Gujarati, Hindi or English. Our code does every calculation, AI only explains it, and every number shows its source."

## Why this technology?
| Choice | Why | Why not the alternative | When we'd change |
|---|---|---|---|
| Next.js | Screens and server in one project, one language and one deployment | React with a separate Python server means two languages and two deployments for four people in three days | If heavy data work needed Python |
| JavaScript | One less thing to learn and explain | TypeScript catches more mistakes early | When the team or code grows |
| Supabase | Real PostgreSQL with no server to run | A file on Vercel can't be saved to reliably | If we outgrew the free plan |
| Redis (Upstash) | Keeps recent map results for 24 hours and expires them by itself | Supabase alone works, but is slower and has no automatic expiry | If traffic stayed small, we'd remove it |
| Overpass | Free, live map data | Google Places costs money and limits storing results | For a real launch, a paid or our own map server |
| Gemini | Handles our three languages and returns JSON in a fixed shape | Our own model needs data and GPUs we don't have | Only `gemini.js` changes if we switch |
| No RAG | Our facts fit in one short prompt | RAG is for searching large document sets | If we add hundreds of scheme documents |
| Browser PDF | Draws Hindi and Gujarati correctly | Many PDF libraries break joined letters | If we needed to email PDFs from the server |

**Next.js or React?** Next.js *is* React, plus page addresses and a server. Don't say you chose it "instead of React".

## Hard questions
**Isn't this just a ChatGPT wrapper?**
Turn off Gemini and the loan plan, sales calculator, scheme comparison and local data still work. The chatbot still answers its six ready questions. AI only explains and understands questions.

**How do you stop the AI making things up?**
It writes blanks, not numbers. We reject any digit or unknown blank, retry once, then use ready-made text. It can still give weak *advice*, so we tell users what to check locally.

**Why does it need a chatbot?**
The report answers the questions we expected. The chatbot lets someone ask their own, such as "What if I save ₹2 lakh?" It stays on their report and their business, and it isn't needed to use the app.

**Can the chatbot give a wrong loan amount?**
It only picks out what the user wants to change. We show that number back, our code checks it and does the calculation. If it misreads the number, the user sees it and can correct it.

**Why not Census data?**
The latest published village count is from 2011. The next Census counts people in early 2027. Until then we use WorldPop's 2026 estimate, which is built from older census counts and satellite maps of buildings. We label it an estimate and can swap in the new Census later.

**OpenStreetMap misses village shops.**
Correct. We ask the user first. If they don't know, we say "at least 2 on the map", never "only 2". We never treat missing data as no competition.

**What if Overpass goes down?**
Redis, then Overpass, then our saved copy in Supabase. The saved copy covers the whole district, so it works even for a village nobody has searched.

**Why Redis *and* Supabase? Isn't that too much for this app?**
For our size, Supabase alone is enough. Redis makes repeat searches faster and reduces load on a free public server. The app works without it, and we can show that.

**Where do the profit rates come from?**
We asked shops, and each row has the date and place. It's a small sample, so the user can change the number.

**Which scheme is best?**
We don't name one. PMEGP can cost least because the government pays a share, but it's only for new units, usually not for shops that only sell, and its approval status has changed this year. We show costs and what to check.

**Are the Mudra and PMEGP payments exact?**
No. Banks set the interest, so the user can change it. We use SBI's published Mudra terms, and we simplify how PMEGP's government share is held for 3 years.

**What is the interest-only time?**
A period before you start paying back the loan itself. We assume interest is still paid, and the user can choose to add it to the loan. For ₹9 lakh that raises the payment from ₹44,729 to ₹46,536.

**Why is 1.25 "comfortable"?**
It leaves a 25% cushion above the payment. It's our cautious assumption, stored as one constant, not a scheme rule.

**What is wrong with the problem statement's formula?**
At a ₹1,40,000 project, 90% is ₹1,26,000 but the cap is ₹1,25,000. The user needs ₹15,000, not ₹14,000. We show that.

**Is user data safe?**
We don't ask for names, phone numbers or caste. Only our server can read the database. Tables are locked, so the browser gets nothing. Saved reports open only by a random link.

**Are your examples real people?**
No, and they're labelled. Their reports run through the same code as everyone else's.

**Did you use AI to write code?**
Answer honestly: "Yes, as an assistant. We designed the parts, reviewed every change and can modify any of it now."

## Live changes to practise without AI
| Person | Change |
|---|---|
| Prince | Change 8% to 7%. Change the 1.25 cushion. Move a report section |
| Jeet | Add a ready question to the chatbot. Add a fourth scheme to compare |
| Shivam | Return the 3 nearest shops. Change the 24-hour cache time |
| Apurva | Add an advice field. Ban a new word |

Do each once alone and once for your backup part.

## When you don't know
"I haven't tested that. I'd check it by…" is a good answer. Never bluff.

## Mock judge prompt
Paste this into Antigravity:

> Act as a strict hackathon judge. I am [name]. Read work/[NAME].md, then only the files I own. Ask me one question at a time about why the code is written this way, what breaks it, and how I'd change it. Wait for my answer, then tell me honestly what was wrong or missing. Include two small live coding changes. Don't write the code for me.

## Demo (3 minutes)
1. **Problem**, 20 seconds
2. **Tap Farida's example:** loan too big, safer amount shown, 40 seconds
3. **Sales per day:** change the profit and watch it move, 30 seconds
4. **A village the judge picks,** tap "I don't know" for shops, 40 seconds
5. **Ask the chatbot** "What if I save 2 lakh?", 25 seconds
6. **Compare schemes, switch to Gujarati, save the PDF,** 25 seconds

Keep Overpass and Gemini switched off on a second laptop, ready to show the backups. Have a recorded video too.
