import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildPlan, planFields } from '@/lib/finance';
import { compareSchemes } from '@/lib/schemes';
import { buildReport } from '@/lib/advice';
import { saveReport } from '@/lib/advice/save';
import { readVillages } from '@/components/home/villages';

export const maxDuration = 60;

// Villages found by name search are not in our list, so the request gives their name.
function findVillage({ village_code, village_name, block_name }) {
  const known = readVillages().find(({ code }) => code === village_code);
  if (known) return { village_code, name: known.name, block: known.block, lat: known.lat, lon: known.lon };
  if (!village_name) return null;
  return { village_code, name: village_name, block: block_name ?? '', lat: null, lon: null };
}

const missing = (source) => ({ value: null, source, quality: 'missing', as_of: null });

// Everything we do not know yet is 'missing'. Sample numbers must never reach a real report.
function locationFor(village, { category, radius_km, shops_user_count }) {
  return {
    village,
    area_type: null,
    category,
    radius_km,
    villages_in_radius: missing('DataMeet village map'),
    people: missing('WorldPop estimate'),
    shops_on_map: missing('Overture Maps'),
    shops_user_count: shops_user_count == null ? missing('You') : { value: shops_user_count, source: 'You', quality: 'measured', as_of: null },
    people_per_shop: missing('Calculated'),
    usual_profit_per_100: { low: null, high: null, source: null, quality: 'missing' },
    prices: [],
    nearest_shops: [],
    warnings: ['SHOPS_INCOMPLETE'],
  };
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
    // Align with components/schemes/compareFor.js: repair is a service, not selling-only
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

    const location = locationFor(village, inputs);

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
