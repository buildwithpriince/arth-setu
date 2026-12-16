# Compare schemes (Jeet)

**Your job:** show the given scheme, PM Mudra and PMEGP side by side, without pretending to know what a bank will decide.

```
lib/schemes/
  rules.js      rates, limits and links as data
  compare.js    one option per scheme
  index.js      compareSchemes()
  *.test.js
```

Use the **same project cost** for each, then reuse Prince's `buildSchedule()`. Never write a second payment formula.

| | Given scheme | PM Mudra (SBI's terms) | PMEGP (village) |
|---|---|---|---|
| Own money | 10% | None up to ₹50,000, then 20% | 10%, or 5% for special groups |
| Government pays | Nothing | Nothing | 25%, or 35% for special groups |
| Loan | The rest, up to the cap | The rest, up to ₹10 lakh for a first-time borrower | The rest |
| Interest | 6.5% or 8% | Set by the bank | Set by the bank |
| Total time used | 12 or 28 quarters | 20 quarters up to ₹5 lakh, then 28 | 28 quarters |
| Interest-only time used | 1 or 2 quarters | 2 quarters, or 4 above ₹5 lakh | 2 quarters (assumed) |
| Project limit for help | ₹50 lakh | None set | ₹20 lakh, or ₹50 lakh for making things |

- **Bank interest is an input.** Start at 12% with the label "Example. Ask your bank." One published Mudra rate is about 12% and another 19 to 21%, so never show one rate as *the* rate.
- `special_group` covers women, SC, ST, OBC, minorities and others. Ask one yes/no question without asking which, and never save it.
- **PMEGP and selling only:** outside a few regions, a shop that only buys and sells usually doesn't qualify. For `activity: sell`, return `fit: unlikely`.
- `PMEGP_CLASS_8_NEEDED` applies above ₹5 lakh, or above ₹10 lakh for making things.
- The PMEGP total is simplified. The bank holds the government's share for 3 years and then sets it against the loan.
- Never name a "best" scheme. Show money needed now, payment, total paid, and what to check.

**Check on Friday morning:** PMEGP's approval ran only to March 2026. Applications were reported paused in autumn and open again on 8 December. Look at https://pmegp.msme.gov.in and update `rules_checked_on`.

Sources: [myScheme PMEGP](https://myscheme.gov.in/schemes/pmegp), [myScheme Mudra](https://myscheme.gov.in/schemes/pmmy), [SBI Mudra terms](https://sbi.bank.in/web/agri-rural/pradhan-mantri-mudra-yojna)

## Tests
`contracts/compare.response.json` holds the right answers for a ₹10 lakh project. Also check these, with 12% bank interest and no special group:

| Project, business | Given scheme | Mudra | PMEGP |
|---|---|---|---|
| 5,00,000 dairy | 22,365 | 29,083 | 18,180 |
| 1,20,000 kirana | 10,801 | 6,980 | 4,363, `unlikely` |

The numbers are the payment every 3 months. Mudra runs for longer than the micro scheme, so a lower payment doesn't mean a cheaper loan.

## Be ready to explain
- Why don't you name a best scheme?
- Why is the bank's interest an input?
- What is simplified in the PMEGP calculation?
- Add a fourth scheme live.
