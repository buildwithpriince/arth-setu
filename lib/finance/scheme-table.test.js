import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LOAN_PERCENT, SCHEMES } from './schemes.js';

const sql = readFileSync('supabase/scheme_tables.sql', 'utf8');

// The rules are in two places, so this fails if someone changes only one of them.
it.each(SCHEMES)('the SQL row for $name matches the code', (scheme) => {
  const numbers = [
    scheme.max_project_cost,
    scheme.max_loan,
    scheme.annual_rate,
    scheme.total_quarters,
    scheme.interest_only_quarters,
    LOAN_PERCENT,
  ].join(', ');
  expect(sql).toContain(`('${scheme.id}', '${scheme.name}', ${numbers},`);
});
