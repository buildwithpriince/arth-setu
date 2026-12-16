# Place and market (Shivam)

**Your job:** turn a village name into honest local facts, and keep the app working when the map service fails.

## Two different questions
| Question | Source |
|---|---|
| How many similar **shops** are nearby? | OpenStreetMap, through the Overpass API |
| How many **people** live nearby? | WorldPop 2026 estimate |

Overpass can't answer the second one. It is a map of places, and few Indian villages have a population written on it.

## Task 1: People nearby (tonight, do this first)
1. Open https://hub.worldpop.org and go to **Population Counts → Individual countries 2015-2030 (1km resolution) R2025A → India → 2026**. Download the `.tif` file. Expect a name close to `ind_pop_2026_CN_1km_R2025A_UA_v1.tif`.
2. Run `scripts/add_population.py` in Google Colab. Instructions are at the top of the file. It writes `villages.csv` with people within 5 km and 10 km.
3. Import `villages.csv` into the Supabase `villages` table. The columns already match.
4. Check that the numbers make sense: Por's 10 km count should be far higher than a remote eastern village's.

The script was tested on a made-up map, not the real file. Read it, because you will be asked how it works.

**If this isn't done by 11 pm,** import `data/villages_vadodara.csv` as it is. The app shows "Not available" for people, and you try again in the morning.

## Task 2: Village search
- Search by the start of the name. The user's text is a value passed to Supabase, never glued into SQL. Remove `%` and `_` first, because they mean "anything" in a search.
- Return at most 10, with the block name, because village names repeat.

## Task 3: Saved copy of all shops (the backup)
`scripts/save_shops.js` asks Overpass **once** for every matching shop in the district and stores them in the Supabase `shops` table.

Area to search (south, west, north, east): `21.73, 72.76, 22.90, 74.38`. That is the village list plus a little over 10 km on each side.

| Category | OpenStreetMap tags |
|---|---|
| dairy | `shop=dairy` |
| retail | `shop=convenience`, `shop=general`, `shop=supermarket` |
| textiles | `shop=clothes`, `shop=fabric`, `shop=tailor`, `craft=tailor` |

**Why one district table and not saved results by area?** Saved results only help for places someone already searched. This table answers for all 1,410 villages, including the one a judge picks.

## Task 4: findShops()
```
1. Redis        found?      → source "cache"
2. Overpass     5 seconds   → source "live_map", then save to Redis
3. Supabase     backup      → source "saved_copy"
4. nothing      → count null, source "none"
```
- Steps 2 and 3 use the same distance function and the same filter.
- For step 3, ask Supabase for a square around the village first, then keep shops inside the circle. The square uses the index, so we don't measure distance to every shop.
- **Distance** uses the haversine formula in `lib/location/distance.js`.
- Send `OVERPASS_USER_AGENT` with each request. Public servers are shared and often busy, and the main one discourages use by apps, so cache results and never call it in a loop.
- An empty but successful answer is `0`. A failure is `null`. Keep these apart.

Test: within 5 km and 10 km, Por (519894) has **16** and **59** villages and Itola (519883) has **11** and **54**, counting itself.

## Task 5: "I don't know"
When the user taps it, the screen calls `/api/shops`. Return the count and the 10 nearest shops with distance.

- 1 or more: "We found **at least** 2 on the map. There may be more."
- 0: "We found none on the map. That does **not** mean there are none. Ask two shopkeepers."
- `null`: "We can't check right now. Ask two shopkeepers."

In the report, show the user's count and the map's count side by side. People per shop uses the larger one. If both are 0 or unknown, return `null`. Never divide by zero.

## Task 6: Local profit and prices
Fill `area_rates` and `prices` **by asking real shops**. Talk to at least two shops per business, in or near the city and in a village.

- Ask: "When you sell ₹100 of goods, about how much do you keep after paying for the goods?"
- `near_city` means within 15 km of Vadodara city centre (22.3072, 73.1812). Everything else is `rural`. This is our own simple rule.
- Every row needs a real source, such as "Shop survey, 3 shops, Padra, 17 Dec 2026". Don't ask an AI for rates.
- No data for an area? Return `missing` and let the user type their own.

## Task 7: Redis (Tier 2)
`lib/cache.js` has two functions, `getCache` and `setCache`.
- Key: `shops:v1:textiles:519894:10`. No need to hash it ourselves, because Redis already hashes keys inside, like `unordered_map`.
- Keep each entry for 24 hours.
- If the Redis settings are empty or Redis fails, return `null` and carry on. A cache must never break the app.

## Be ready to explain
- What happens, step by step, when Overpass is down? Show it: put a wrong address in `OVERPASS_URL` and search a new village.
- Why both Redis and Supabase? (Redis is a fast short-term memory that forgets. Supabase is the permanent record.)
- Why not measure straight-line distance on latitude and longitude?
- How good is the population estimate? (It is a model built from older census counts and satellite maps of buildings. It's newer than 2011, but not a count.)
- Change 10 km to 15 km live, and say what else must change. (The people columns need a new run.)
