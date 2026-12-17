import { readVillages } from '@/components/home/villages';
import { buildPlan } from '@/lib/finance/plan.js';
import demoCases from '@/data/demo-cases.json';
import Examples from './Examples.jsx';

export default function ExamplesPage() {
  const villages = new Map(readVillages().map((village) => [village.code, village]));
  const examples = demoCases.map(({ id, name, inputs }) => {
    const village = villages.get(inputs.village_code);
    if (!village) throw new Error('Example village missing');
    const { status } = buildPlan(inputs).affordability;
    return { id, name, inputs, village, status };
  });
  return <Examples examples={examples} />;
}
