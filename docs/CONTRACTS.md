# Data contracts

A contract is like a C++ header file: it fixes the shape so everyone can build at once. Code against the JSON files in `contracts/`.

**Change rule:** agree in the group chat, then Prince edits this file and the sample in one pull request.

## Web addresses
| Method and path | Owner | Sample |
|---|---|---|
| `GET /api/health` | Prince | `{"status": "ok"}` |
| `POST /api/finance/plan` | Prince | `finance-plan.request.json`, `finance-plan.response.json` |
| `POST /api/finance/compare` | Jeet | `compare.request.json`, `compare.response.json` |
| `GET /api/villages?q=por` | Shivam | `villages.response.json` (at most 10) |
| `GET /api/shops?village_code=519894&category=textiles&radius_km=10` | Shivam | `shops.response.json` |
| `POST /api/report` | Apurva | `report.request.json`, `report.response.json` |
| `GET /api/report/[id]` | Apurva | Same as `report.response.json` |
| `POST /api/chat` | Jeet | `chat.request.json`, `chat.response.json` |

`/api/report` returns the whole report: `location`, `finance`, `comparison` and `advice`. The screens use `/api/shops` for the "I don't know" button, `/api/finance/plan` for the live sales calculator, and `/api/finance/compare` when the user changes the bank rate.

## Functions between parts
Parts call each other as functions, not over HTTP.

```js
// lib/finance/index.js
buildPlan(input)          // returns finance-plan.response.json
buildSchedule({ loan, rate, total_quarters, interest_only_quarters, mode })
// returns { quarterly_instalment, total_repayment, schedule }

// lib/schemes/index.js
compareSchemes(input)     // returns compare.response.json

// lib/location/index.js
await findShops({ village_code, category, radius_km })
await buildLocation({ village_code, category, radius_km, shops_user_count })
// returns location.response.json

// lib/advice/index.js
buildFacts({ location, finance, comparison, language })  // { loan_amount: '₹9,00,000', ... }
checkText(text, facts)                                   // { ok: true } or { ok: false, reason }
fillBlanks(text, facts)                                  // text with real values

// lib/advice/gemini.js
await askGemini({ prompt, schema })                      // plain object, or throws
```

If a function isn't merged yet, use the sample JSON or a small fake. Don't write your own copy of someone else's function.

## Allowed values
| Field | Values |
|---|---|
| `category` | `dairy`, `retail`, `textiles`, `mill`, `repair`, `other` |
| `activity` | `make` or `sell`. Dairy and mill are always `make`, retail always `sell`. Textiles and other ask the user. Repair has none yet, because it is a service |
| `language` | `en`, `hi`, `gu` |
| `radius_km` | `5`, `10` |
| `interest_only_mode` | `pay` (default), `capitalise` |
| `area_type` | `near_city`, `rural` |
| `affordability.status` | `comfortable`, `tight`, `not_affordable` |
| `quality` | `measured`, `partial`, `user_reported`, `estimate`, `missing` |
| `shops.source` | `cache`, `live_map`, `saved_copy`, `none` |
| `comparison.options[].fit` | `check`, `unlikely` |
| `meta.source`, `chat.source` | `ai`, `ready_made` |
| `chat.kind` | `answer`, `what_if`, `off_topic` |

## Input rules
- `margin` (the user's savings): whole rupees, 1,000 to 1,00,00,000
- `profit_per_100`: more than 0, at most 100
- `monthly_fixed_cost`: zero or more. Rent, wages and electricity. Not stock, not the loan payment
- `profit_per_100` and `monthly_fixed_cost` come together or not at all. Without them, `sales_target`, `affordability` and `budget_split` are `null`
- `expected_monthly_sales`: optional. Without it, `affordability` is `null`
- `shops_user_count`: a whole number, or `null` for "I don't know"
- `shops.count`: `null` when no source answered. **Never turn `null` into 0**
- Chat: the last 6 messages at most, 500 characters each, and the last one is from the user. `inputs` and `location` are `null` before a report exists. The server recalculates all money from `inputs`
- Chat `changes` may hold only `margin`, `profit_per_100`, `monthly_fixed_cost` and `expected_monthly_sales`, inside the limits above
- `special_group`: sent only to `/api/finance/compare`, never saved

## Codes
The server sends codes and the screens translate them.

| Code | Meaning in simple words |
|---|---|
| `LOAN_CAP_SHORTFALL` | The scheme has an upper limit, so you need a little more of your own money |
| `PROJECT_CAPPED` | Your savings are more than this scheme can use |
| `WORKING_CAPITAL_EXCEEDS_PROJECT` | Your stock and running costs are more than the whole project |
| `PEOPLE_IS_ESTIMATE` | The number of people is an estimate |
| `SHOPS_INCOMPLETE` | The map misses many small shops |
| `SC_FAMILIES_ONLY` | For Scheduled Caste families. The agency checks income too |
| `BANK_DECIDES` | The bank sets the interest and decides |
| `PMEGP_NEW_UNITS_ONLY` | Only for a new business that has had no other government subsidy |
| `PMEGP_HELP_LOCKED_3_YEARS` | The government's share is held for 3 years, then set against your loan |
| `PMEGP_CLASS_8_NEEDED` | You must have passed Class 8 |
| `PMEGP_STATUS_CHECK` | Check that applications are open before you plan on it |
| `PMEGP_SELLING_ONLY_LIMITED` | Usually not for shops that only buy and sell |

## Errors
Status `400` for bad input, `404` for an unknown village or report, `500` for a bug. Shape: `{"error": "Plain message"}`.

Gemini, Overpass or Redis failing is **not** an error. Return `200` with the backup result.
