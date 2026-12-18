import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync(new URL('../../app/print.css', import.meta.url), 'utf8');

test('the report print hide rule includes the disclosure and Leaflet controls', () => {
  const hideRule = css.match(/@media print\s*\{[\s\S]*?body:has\(\[data-report-print\]\) :is\(([^)]*)\)\s*\{\s*display:\s*none\s*!important;/);
  const selectors = hideRule?.[1].split(',').map((selector) => selector.trim());

  expect(selectors).toEqual(expect.arrayContaining(['summary', '[role="button"]', '.leaflet-control-zoom']));
});

test('report table rows stay together across page breaks', () => {
  const rowRule = css.match(/main tr\s*\{([^{}]*)\}/)?.[1];

  expect(rowRule).toMatch(/^\s*break-inside:\s*avoid;/m);
});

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
