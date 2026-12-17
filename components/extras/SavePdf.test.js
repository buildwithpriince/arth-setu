import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync(new URL('../../app/print.css', import.meta.url), 'utf8');

test('the transparent print background excludes i elements', () => {
  const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*background-color:\s*transparent\s*!important;/g)]
    .map(([, selector]) => selector.trim());

  expect(selectors).toEqual(['body:has([data-report-print]) main :where(:not(i))']);
});

test('report i elements keep their exact colours in print', () => {
  const barRule = css.match(/main :where\(i\)\s*\{([^{}]*)\}/)?.[1];

  expect(barRule).toMatch(/^\s*print-color-adjust:\s*exact;/m);
  expect(barRule).toMatch(/^\s*-webkit-print-color-adjust:\s*exact;/m);
});
