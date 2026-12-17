import { describe, expect, it } from 'vitest';
import sample from '@/contracts/report.response.json';
import { getReadyMadeAdvice } from '@/lib/advice/ready-made.js';
import { tipLists } from './tip-lists';

const HEADINGS = ['good_points', 'weak_points', 'chances', 'risks', 'next_steps'];

function expectFullLists(lists) {
  expect(Object.keys(lists)).toEqual(HEADINGS);
  for (const tip of Object.values(lists).flat()) {
    expect(typeof tip).toBe('string');
    expect(tip).not.toMatch(/undefined|\{\{/);
  }
}

describe('tip lists', () => {
  it('reads the agreed sample', () => {
    const lists = tipLists(sample.advice);
    expectFullLists(lists);
    expect(lists.chances[0]).toBe('School uniforms: Schools need them every year. Ask one school who makes its uniforms now.');
  });

  // Fails if the ready-made guide changes its shape, before the page can break.
  it.each(['dairy', 'retail', 'textiles', 'mill', 'repair', 'other'])('reads the real guide for %s in every language', (category) => {
    for (const language of ['en', 'hi', 'gu']) expectFullLists(tipLists(getReadyMadeAdvice(category, language)));
  });
});
