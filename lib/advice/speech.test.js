import { describe, it, expect } from 'vitest';
import { formatForSpeech, pickVoice } from './speech.js';

describe('speech formatting and voice selection', () => {
  it('strips Indian commas from rupee amounts in en, hi, and gu so TTS reads the full number', () => {
    expect(formatForSpeech('Loan of ₹4,00,000 for ₹44,729', 'en')).toBe(
      'Loan of 400000 rupees for 44729 rupees'
    );
    expect(formatForSpeech('लोन ₹9,00,000 और 99,999 लोग', 'hi')).toBe(
      'लोन 900000 रुपये और 99999 लोग'
    );
    expect(formatForSpeech('લોન ₹4,00,000 અને ₹15,000', 'gu')).toBe(
      'લોન 400000 રૂપિયા અને 15000 રૂપિયા'
    );
  });

  it('selects Gujarati voice first, or falls back to Hindi/en-IN when Gujarati is absent', () => {
    const voicesWithGu = [
      { name: 'English US', lang: 'en-US' },
      { name: 'Hindi', lang: 'hi-IN' },
      { name: 'Gujarati', lang: 'gu-IN' },
    ];
    expect(pickVoice(voicesWithGu, 'gu')?.lang).toBe('gu-IN');
    expect(pickVoice(voicesWithGu, 'hi')?.lang).toBe('hi-IN');

    const voicesWithoutGu = [
      { name: 'English US', lang: 'en-US' },
      { name: 'Hindi', lang: 'hi-IN' },
    ];
    expect(pickVoice(voicesWithoutGu, 'gu')?.lang).toBe('hi-IN');
  });
});
