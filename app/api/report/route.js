import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildPlan, planFields } from '@/lib/finance';
import { compareSchemes } from '@/lib/schemes';
import { haversineKm } from '@/lib/geo/haversine';
import { GET as getShops } from '@/app/api/shops/route';
import { buildReport } from '@/lib/advice';
import { saveReport } from '@/lib/advice/save';
import { readVillages } from '@/components/home/villages';
import { shopCounts } from '@/components/area/shopCounts';

export const maxDuration = 60;

// Villages found by name search are not in our list, so the request gives their name.
function findVillage({ village_code, village_name, block_name }) {
  const known = readVillages().find(({ code }) => code === village_code);
  if (known) return { village_code, name: known.name, block: known.block, lat: known.lat, lon: known.lon };
  if (!village_name) return null;
  return { village_code, name: village_name, block: block_name ?? '', lat: null, lon: null };
}

function countVillagesInRadius(center, radiusKm) {
  const list = readVillages();
  if (!list.length || !Number.isFinite(center?.lat) || !Number.isFinite(center?.lon)) return null;
  let count = 0;
  for (const v of list) {
    if (v.code === center.village_code) continue;
    if (haversineKm(center.lat, center.lon, v.lat, v.lon) <= radiusKm) count += 1;
  }
  return count;
}

const ReportRequestShape = z
  .object({
    language: z.enum(['en', 'hi', 'gu']).default('en'),
    village_code: z.coerce.string().min(1),
    village_name: z.string().trim().max(80).nullish(),
    block_name: z.string().trim().max(80).nullish(),
    category: planFields.category,
    business_name: z.string().trim().max(80).nullish(),
    activity: z.enum(['make', 'sell']).nullish(),
    radius_km: z.union([z.literal(5), z.literal(10)]).default(10),
    shops_user_count: z.number().int().min(0).nullish().default(null),
    margin: planFields.margin,
    profit_per_100: planFields.profit_per_100.default(null),
    monthly_fixed_cost: planFields.monthly_fixed_cost.default(null),
    expected_monthly_sales: planFields.expected_monthly_sales.default(null),
    interest_only_mode: planFields.interest_only_mode,
  })
  .refine(
    (d) => (d.profit_per_100 == null) === (d.monthly_fixed_cost == null),
    'Give both profit_per_100 and monthly_fixed_cost, or neither.'
  );

// null when the shops cannot be read, so the report says 'missing' and still opens.
async function loadShops(village, { category, shops_user_count }) {
  if (!Number.isFinite(village.lat) || !Number.isFinite(village.lon)) return null;
  const params = new URLSearchParams({
    lat: village.lat, lon: village.lon, category,
    village_code: village.village_code, region_label: `${village.name}, ${village.block}`,
  });
  if (shops_user_count != null) params.set('user_count', shops_user_count);
  try {
    const response = await getShops(new Request(`http://localhost/api/shops?${params}`));
    return response.ok ? await response.json() : null;
  } catch (error) {
    console.warn('The report has no shops, because they could not be read.', error);
    return null;
  }
}

async function buildRealLocation(resolvedVillage, inputs) {
  const geo = await loadShops(resolvedVillage, inputs);
  const isNear = inputs.radius_km === 5;
  const peopleValue = (isNear ? geo?.people_5km : geo?.people_10km) ?? null;
  const mappedShops = (isNear ? geo?.competitors_5km : geo?.competitors_10km) ?? [];
  // The same count as the map on the screen. 0 found is kept as "not known", because the map can miss shops.
  const counts = shopCounts(geo, inputs.category);
  const shopsOnMapValue = (isNear ? counts.within5 : counts.within10) || null;
  const peoplePerShop = peopleValue && shopsOnMapValue ? Math.round(peopleValue / shopsOnMapValue) : null;

  return {
    village: resolvedVillage,
    area_type: resolvedVillage.block === 'Vadodara' ? 'near_city' : 'rural',
    category: inputs.category,
    radius_km: inputs.radius_km,
    villages_in_radius: {
      value: countVillagesInRadius(resolvedVillage, inputs.radius_km),
      source: 'DataMeet village map',
      quality: Number.isFinite(resolvedVillage.lat) ? 'measured' : 'missing',
      as_of: null,
    },
    people: {
      value: peopleValue,
      source: 'WorldPop estimate',
      quality: peopleValue == null ? 'missing' : 'estimate',
      as_of: geo?.people_year ?? null,
    },
    shops_on_map: {
      value: shopsOnMapValue,
      source: 'Overture Maps',
      quality: shopsOnMapValue == null ? 'missing' : 'partial',
      as_of: geo?.retrieved_at ? geo.retrieved_at.slice(0, 10) : null,
    },
    shops_user_count: {
      value: inputs.shops_user_count ?? null,
      source: 'You',
      quality: inputs.shops_user_count == null ? 'missing' : 'measured',
      as_of: null,
    },
    people_per_shop: {
      value: peoplePerShop,
      source: 'Calculated',
      quality: peoplePerShop == null ? 'missing' : 'estimate',
      as_of: null,
    },
    usual_profit_per_100: { low: null, high: null, source: null, quality: 'missing' },
    prices: [],
    nearest_shops: mappedShops.slice(0, 5).map((s) => ({
      name: s.name ?? null,
      distance_km: s.distance_km ?? null,
      lat: s.lat,
      lon: s.lon,
    })),
    warnings: ['PEOPLE_IS_ESTIMATE', 'SHOPS_INCOMPLETE'],
  };
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = ReportRequestShape.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const inputs = parsed.data;
    const village = findVillage(inputs);
    if (!village) return NextResponse.json({ error: 'Unknown village' }, { status: 400 });

    const plan = buildPlan({
      margin: inputs.margin,
      category: inputs.category,
      profit_per_100: inputs.profit_per_100,
      monthly_fixed_cost: inputs.monthly_fixed_cost,
      expected_monthly_sales: inputs.expected_monthly_sales,
      interest_only_mode: inputs.interest_only_mode,
    });

    const isService = inputs.category === 'repair';
    const rawCompare = compareSchemes({
      project_cost: plan.project_cost,
      margin: inputs.margin,
      category: inputs.category,
      activity: isService ? 'sell' : (inputs.activity ?? 'sell'),
      special_group: false,
      bank_rate_percent: 12,
    });
    const compare = isService
      ? {
          ...rawCompare,
          options: rawCompare.options.map((opt) => ({
            ...opt,
            fit: 'check',
            reasons: opt.reasons.filter((r) => r !== 'PMEGP_SELLING_ONLY_LIMITED'),
          })),
        }
      : rawCompare;

    const location = await buildRealLocation(village, inputs);

    const report = await buildReport({
      inputs,
      business: inputs.category,
      language: inputs.language,
      plan,
      compare,
      location,
    });

    report.report_id = await saveReport({
      language: inputs.language,
      inputs,
      result: report,
    });

    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not build report', message: err.message },
      { status: 500 }
    );
  }
}
