import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildPlan, planFields } from '@/lib/finance';
import { compareSchemes } from '@/lib/schemes';
import { haversineKm } from '@/lib/geo/haversine';
import { GET as getShops } from '@/app/api/shops/route';
import { buildReport } from '@/lib/advice';
import { saveReport } from '@/lib/advice/save';
import sampleReport from '@/contracts/report.response.json';

export const maxDuration = 60;

let villageList = null;
let villageMap = null;

function loadVillages() {
  if (villageList && villageMap) return { villageList, villageMap };
  villageList = [];
  villageMap = new Map();
  try {
    const csv = fs.readFileSync(path.resolve(process.cwd(), 'data', 'villages_vadodara.csv'), 'utf8');
    for (const line of csv.split(/\r?\n/).slice(1)) {
      const [village_code, name, block, lat, lon] = line.split(',');
      if (village_code && name) {
        const entry = {
          village_code: village_code.trim(),
          name: name.trim(),
          block: block?.trim() || 'Vadodara',
          lat: Number(lat),
          lon: Number(lon),
        };
        villageList.push(entry);
        villageMap.set(entry.village_code, entry);
      }
    }
  } catch {
    // Fall back to request/sample village if CSV is unavailable
  }
  return { villageList, villageMap };
}

function countVillagesInRadius(center, radiusKm) {
  const { villageList: list } = loadVillages();
  if (!list.length || !Number.isFinite(center.lat) || !Number.isFinite(center.lon)) return null;
  let count = 0;
  for (const v of list) {
    if (v.village_code === center.village_code) continue;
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

async function buildRealLocation(inputs) {
  const { villageMap: map } = loadVillages();
  const resolvedVillage = map.get(String(inputs.village_code)) || {
    village_code: inputs.village_code,
    name: inputs.village_name || sampleReport.location.village.name,
    block: inputs.block_name || sampleReport.location.village.block,
    lat: sampleReport.location.village.lat,
    lon: sampleReport.location.village.lon,
  };

  let geo = null;
  try {
    const params = new URLSearchParams({
      lat: String(resolvedVillage.lat),
      lon: String(resolvedVillage.lon),
      category: inputs.category,
      village_code: resolvedVillage.village_code,
      region_label: `${resolvedVillage.name}, ${resolvedVillage.block}`,
    });
    if (inputs.shops_user_count != null) params.set('user_count', String(inputs.shops_user_count));
    const geoRes = await getShops(new Request(`http://localhost/api/shops?${params.toString()}`));
    if (geoRes.ok) geo = await geoRes.json();
  } catch {
    geo = null;
  }

  const peopleValue = inputs.radius_km === 5 ? (geo?.people_5km ?? null) : (geo?.people_10km ?? null);
  const mappedShops = inputs.radius_km === 5 ? (geo?.competitors_5km ?? []) : (geo?.competitors_10km ?? []);
  const hasMappedCoverage = geo && geo.data_source !== 'supabase_empty' && geo.osm_coverage_level !== 'none';
  const shopsOnMapValue = hasMappedCoverage ? mappedShops.length : null;
  const peoplePerShop =
    peopleValue != null && shopsOnMapValue != null && shopsOnMapValue > 0
      ? Math.round(peopleValue / shopsOnMapValue)
      : null;

  return {
    village: resolvedVillage,
    area_type: resolvedVillage.block === 'Vadodara' ? 'near_city' : 'rural',
    category: inputs.category,
    radius_km: inputs.radius_km,
    villages_in_radius: {
      value: countVillagesInRadius(resolvedVillage, inputs.radius_km),
      source: 'DataMeet village map',
      quality: 'measured',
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
      source: 'OpenStreetMap',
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
    usual_profit_per_100: sampleReport.location.usual_profit_per_100,
    prices: sampleReport.location.prices,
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

    const location = await buildRealLocation(inputs);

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
