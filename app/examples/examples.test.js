import { expect, test } from 'vitest';
import demoCases from '@/data/demo-cases.json';
import { readVillages } from '@/components/home/villages';
import { answersFromExample } from '@/components/start/answers';
import { buildPlan } from '@/lib/finance/plan.js';

test.each(demoCases)('$name opens with a known village and the expected plan', ({ inputs, expected_result }) => {
  const village = readVillages().find(({ code }) => code === inputs.village_code);
  expect(village).toBeDefined();
  const answers = answersFromExample({ village, inputs });
  expect(answers).toMatchObject({ ...inputs, village, is_example: true });
  const plan = buildPlan(answers);
  expect(plan.affordability.status).toBe(expected_result);
  if (expected_result === 'not_affordable') {
    expect(plan.affordability.safer_loan_amount).toBeLessThan(plan.loan_amount);
  }
});
