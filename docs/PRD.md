# Master PRD: ArthSetu

*"Setu" means bridge: from savings to a business.*

## Problem
Government schemes lend first-time rural entrepreneurs up to 90% of a project's cost. Many still fail because they pick a business by hearsay and don't understand the repayments.

## User
Someone in a village with some savings and a business idea. They may never have taken a loan, read slowly, and use a low-cost Android phone. They prefer Gujarati or Hindi.

## What the user does
1. Picks a language, or taps **See an example**.
2. Picks their village, business and savings.
3. Says how many similar shops are nearby, or taps **I don't know**.
4. Fills in the sales calculator: profit on every ₹100 sold, fixed monthly costs, expected sales.
5. Gets one report: the loan, the sales needed to repay it, other schemes, and the local business study.
6. Asks the chatbot questions, such as "What if I save ₹2 lakh?"
7. Saves the report as a PDF or shares a link.

## What sets us apart
1. **"You can borrow ₹9 lakh, but should you?"** We show the sales needed *per day* to repay, and a safer loan amount.
2. **Every number shows its source.** Measured, estimated, told by the user, or missing.
3. **The AI cannot invent results.** It writes words with blanks, and our code fills them in. The chatbot follows the same rule.

## Tier 1: the app
Merged by Thursday 8 pm. Nothing in Tier 2 starts before its owner's Tier 1 work is done.

| # | Feature | Owner |
|---|---|---|
| 1 | Project cost, loan amount, scheme choice, quarterly payment table | Prince |
| 2 | **Sales calculator:** sales needed per month and per day to repay | Prince |
| 3 | Phone-friendly questions and report | Prince |
| 4 | **Chatbot:** explains the report and answers "what if" questions | Jeet |
| 5 | **Compare schemes:** the given schemes, PM Mudra and PMEGP | Jeet |
| 6 | Village search, people nearby, usual local profit and prices | Shivam |
| 7 | **Similar shops, with "I don't know":** live map search, with the Supabase copy as backup | Shivam |
| 8 | Advice: customers, chances, strengths and weaknesses, risks, pricing | Apurva |
| 9 | **English, Hindi and Gujarati** for the app, report and chatbot | Apurva |

## Tier 2: polish
| # | Feature | Owner |
|---|---|---|
| 10 | **Three one-tap examples** | Jeet |
| 11 | **Save as PDF** | Jeet |
| 12 | Saved reports with a share link | Apurva |
| 13 | **Redis cache** in front of the map search | Shivam |
| 14 | Read the report aloud | Jeet |

## Will not build
User accounts and passwords, all-India data, live mandi prices, loan applications, a mobile app. These are "next steps".

**Why no login:** it adds a password step for someone who reads slowly, and we don't need to know who they are. The examples open with one tap, and a saved report opens by its private link.

## Limits
- **Area:** villages in Vadodara district as drawn in 2011, which includes today's Chhota Udaipur district.
- **Businesses:** dairy, retail (kirana), textiles, flour mill, repairs, and "other", where users type their own.

## The two given schemes
| | Micro Finance | Term Loan |
|---|---|---|
| Project cost | Up to ₹1,40,000 | Above ₹1,40,000, up to ₹50,00,000 |
| Loan | 90%, at most ₹1,25,000 | 90%, at most ₹45,00,000 |
| Interest per year | 6.5% | 8% |
| Total time | 3 years (12 quarters) | 7 years (28 quarters) |
| Interest-only time, inside total time | 3 months (1 quarter) | 6 months (2 quarters) |

## Decisions the problem statement leaves open
| Gap | Our decision |
|---|---|
| Cost of exactly ₹1,40,000 | Micro Finance, because the scheme says "up to" ₹1.40 lakh |
| 90% of ₹1,40,000 is ₹1,26,000, above the ₹1,25,000 cap | Cap the loan and show the extra cash needed |
| Savings above ₹5,00,000 | Cap the project at ₹50 lakh and show the unused savings |
| Interest during the interest-only time | Default: the user pays it. Option: add it to the loan |
| Who is eligible | Not decided by us. The report says where to ask |

## Where each kind of data comes from
| Data | Source | Why |
|---|---|---|
| Similar shops | OpenStreetMap through Overpass | Free and live, but misses many village shops |
| People nearby | WorldPop 2026 estimate | OpenStreetMap maps places and can't count people. The next Census counts people in early 2027 |
| Profit rates and prices | Our own shop survey and official pages | Rates differ by area, and no free source has them by village |
| Scheme rules | Problem statement, myScheme, SBI | Each rule has a link and a checked date |

## Done means
- A new user gets a report in under 3 minutes on a phone.
- All money tests pass.
- With Gemini, Overpass and Redis all switched off, the app still gives a full report.
- Each person can explain their part and change it live without AI.
