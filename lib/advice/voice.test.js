import { describe, it, expect, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { parseVoiceFallback, extractVoiceInputs } = await import('./voice.js');

describe('voice input extraction', () => {
  it('extracts category and lakh/thousand amounts in English, Hindi, and Gujarati offline', () => {
    expect(parseVoiceFallback('I want to open a dairy with 1 lakh rupees')).toEqual({
      village_query: null,
      category: 'dairy',
      business_name: null,
      margin: 100000,
    });
    expect(parseVoiceFallback('मुझे ५० हजार में किराना दुकान खोलनी है')).toEqual({
      village_query: null,
      category: 'retail',
      business_name: null,
      margin: 50000,
    });
    expect(parseVoiceFallback('મારે ૧ લાખ રૂપિયામાં સિલાઈનું કામ કરવું છે')).toEqual({
      village_query: null,
      category: 'textiles',
      business_name: null,
      margin: 100000,
    });
  });

  it('uses Gemini extraction when available and falls back cleanly on error', async () => {
    const fakeAsk = vi.fn().mockResolvedValue({
      village_query: 'Por',
      category: 'other',
      business_name: 'pickle making',
      margin: 75000,
    });
    const ok = await extractVoiceInputs({ transcript: 'Pickle making in Por 75k', language: 'en', askFn: fakeAsk });
    expect(ok.source).toBe('ai');
    expect(ok.village_query).toBe('Por');
    expect(ok.business_name).toBe('pickle making');
    expect(ok.margin).toBe(75000);

    const brokenAsk = vi.fn().mockRejectedValue(new Error('Rate limit'));
    const fb = await extractVoiceInputs({ transcript: 'Dairy 1 lakh', language: 'en', askFn: brokenAsk });
    expect(fb.source).toBe('fallback');
    expect(fb.category).toBe('dairy');
    expect(fb.margin).toBe(100000);
  });
});
