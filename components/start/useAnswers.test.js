import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EMPTY_ANSWERS } from './answers.js';

const POR = { code: '519894', name: 'Por' };
let saved;

// A fresh import is like refreshing the page: only sessionStorage is kept.
const openPage = () => {
  vi.resetModules();
  return import('./useAnswers.js');
};

beforeEach(() => {
  saved = {};
  vi.stubGlobal('sessionStorage', {
    getItem: (key) => saved[key] ?? null,
    setItem: (key, text) => { saved[key] = text; },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('starts empty when nothing is saved', async () => {
  const { readAnswers } = await openPage();
  expect(readAnswers()).toEqual(EMPTY_ANSWERS);
});

it('keeps the answers after the page is refreshed', async () => {
  const first = await openPage();
  first.changeAnswers({ village: POR, margin: 100000 });
  const second = await openPage();
  expect(second.readAnswers()).toMatchObject({ village: POR, margin: 100000, shops_user_count: null });
});

it('stops calling it an example when a number is changed', async () => {
  const { changeAnswers, readAnswers, setAnswers } = await openPage();
  setAnswers({ ...EMPTY_ANSWERS, is_example: true });
  changeAnswers({ margin: 20000 });
  expect(readAnswers().is_example).toBe(false);
});

it('starts again when the saved text is broken', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  saved.answers = '{broken';
  const { readAnswers } = await openPage();
  expect(readAnswers()).toEqual(EMPTY_ANSWERS);
  expect(console.warn).toHaveBeenCalledOnce();
});
