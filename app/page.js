import Home from '@/components/home/Home';
import { villagesAround } from '@/components/home/villages';
import comparison from '@/contracts/compare.response.json';
import demoCases from '@/data/demo-cases.json';
import { buildPlan } from '@/lib/finance';

function exampleFor({ id, name, inputs }) {
  const plan = buildPlan(inputs);
  return {
    id,
    name,
    category: inputs.category,
    savings: inputs.margin,
    loan: plan.loan_amount,
    mustSell: plan.sales_target.minimum_daily_sales,
    expects: Math.round(inputs.expected_monthly_sales / plan.sales_target.selling_days),
    status: plan.affordability.status,
  };
}

// Runs while building, so phones get only the finished numbers.
export default function Page() {
  return (
    <Home
      examples={demoCases.map(exampleFor)}
      areas={villagesAround(demoCases.map((demo) => demo.inputs.village_code))}
      schemes={comparison.options}
    />
  );
}
