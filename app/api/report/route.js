import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildPlan, planFields } from '@/lib/finance';
import { compareSchemes } from '@/lib/schemes';
import { buildReport } from '@/lib/advice';
import { saveReport } from '@/lib/advice/save';
import sampleReport from '@/contracts/report.response.json';

export const maxDuration = 60;

const ReportRequestShape = z
  .object({
    language: z.enum(['en', 'hi', 'gu']).default('en'),
    village_code: z.string().min(1),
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
    const plan = buildPlan({
      margin: inputs.margin,
      category: inputs.category,
      profit_per_100: inputs.profit_per_100,
      monthly_fixed_cost: inputs.monthly_fixed_cost,
      expected_monthly_sales: inputs.expected_monthly_sales,
      interest_only_mode: inputs.interest_only_mode,
    });

    const compare = compareSchemes({
      project_cost: plan.project_cost,
      margin: inputs.margin,
      category: inputs.category,
      activity: inputs.activity ?? 'sell',
      special_group: false,
      bank_rate_percent: 12,
    });

    // Use sample location until Shivam merges lib/location
    const location = {
      ...sampleReport.location,
      category: inputs.category,
      radius_km: inputs.radius_km,
      shops_user_count: {
        value: inputs.shops_user_count ?? null,
        source: 'You',
        quality: inputs.shops_user_count == null ? 'missing' : 'measured',
        as_of: null,
      },
    };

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
