import { expect, test } from 'vitest';
import { chooseSpeech, gujaratiToHindiLetters } from './voice.js';

const david = { name: 'Microsoft David', lang: 'en-US' };
const ravi = { name: 'Microsoft Ravi', lang: 'en-IN' };
const googleHindi = { name: 'Google हिन्दी', lang: 'hi-IN' };
const kalpana = { name: 'Microsoft Kalpana', lang: 'hi-IN' };
const dhwani = { name: 'Microsoft Dhwani Online (Natural) - Gujarati (India)', lang: 'gu-IN' };

test('Gujarati letters become the same Hindi letters, and digits stay', () => {
  expect(gujaratiToHindiLetters('રોજ 2437 રૂપિયા વેચો.')).toBe('रोज 2437 रूपिया वेचो.');
});

test('a real Gujarati voice reads the Gujarati text as it is', () => {
  const choice = chooseSpeech([david, googleHindi, dhwani], 'gu', 'રોજ વેચો');
  expect(choice).toEqual({ voice: dhwani, text: 'રોજ વેચો' });
});

test('without a Gujarati voice, a Hindi voice reads it in Hindi letters', () => {
  const choice = chooseSpeech([david, ravi, googleHindi], 'gu', 'રોજ વેચો');
  expect(choice).toEqual({ voice: googleHindi, text: 'रोज वेचो' });
});

test('Hindi and Gujarati never use an English voice', () => {
  expect(chooseSpeech([david, ravi], 'gu', 'રોજ')).toBeNull();
  expect(chooseSpeech([david, ravi], 'hi', 'रोज')).toBeNull();
});

test('the clearer voice is chosen when there are two', () => {
  expect(chooseSpeech([kalpana, googleHindi], 'hi', 'x').voice).toBe(googleHindi);
});

test('English prefers an Indian voice', () => {
  expect(chooseSpeech([david, ravi], 'en', 'Sell').voice).toBe(ravi);
  expect(chooseSpeech([david], 'en', 'Sell').voice).toBe(david);
});
