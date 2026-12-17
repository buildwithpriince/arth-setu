import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildReport } from '@/lib/advice';

export const maxDuration = 60;

const ReportInput = z.object({
  business: z.enum(['dairy', 'retail', 'textiles']).default('dairy'),
  language: z.enum(['en', 'hi', 'gu']).default('en'),
  own_money: z.number().positive(),
  village_code: z.string().optional(),
});

// Sample data matching contracts/report.response.json until Prince, Jeet, and Shivam merge
const SAMPLE_PLAN = {
  own_contribution: 100000,
  project_cost: 1000000,
  loan_amount: 900000,
  quarterly_instalment: 44729,
  total_repayment: 1198965,
  scheme: { name: 'Term Loan Scheme', annual_rate_percent: 8 },
  sales_target: {
    minimum_daily_sales: 2100,
    minimum_monthly_sales: 54600,
    expected_monthly_sales: 140000,
  },
  affordability: { status: 'comfortable', safer_loan: 750000 },
};

const SAMPLE_COMPARE = {
  options: [{ id: 'pmegp', government_help: 350000 }],
};

const SAMPLE_LOCATION = {
  village: { name: 'Por', block: 'Vadodara' },
  radius_km: 10,
  people: { value: 99999 },
  shops_on_map: { value: 2 },
};

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = ReportInput.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const report = await buildReport({
      business: parsed.data.business,
      language: parsed.data.language,
      plan: { ...SAMPLE_PLAN, own_contribution: parsed.data.own_money },
      compare: SAMPLE_COMPARE,
      location: SAMPLE_LOCATION,
    });

    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not build report', message: err.message },
      { status: 500 }
    );
  }
}
