import Cover from '@/components/cover/Cover';
import { buildPlan } from '@/lib/finance';

// One invented business with three loan sizes. It is labelled "Example" on screen.
const EXAMPLE_BUSINESS = {
  category: 'textiles',
  profit_per_100: 20,
  monthly_fixed_cost: 12000,
  expected_monthly_sales: 140000,
};
const EXAMPLE_SAVINGS = [50000, 100000, 200000];

// Runs on the server while building, so phones do not download the loan code.
export default function Home() {
  const examples = EXAMPLE_SAVINGS.map((margin) => {
    const plan = buildPlan({ ...EXAMPLE_BUSINESS, margin });
    return { loan: plan.loan_amount, status: plan.affordability.status };
  });
  return <Cover examples={examples} sales={EXAMPLE_BUSINESS.expected_monthly_sales} />;
}
