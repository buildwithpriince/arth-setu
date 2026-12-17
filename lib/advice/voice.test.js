import { describe, it, expect, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { parseVoiceFallback, extractVoiceInputs } = await import('./voice.js');

describe('voice input extraction', () => {
  it('extracts village, category, and lakh/thousand amounts in English, Hindi, and Gujarati offline', () => {
    expect(parseVoiceFallback('I want to open a dairy in Por with 1 lakh rupees')).toMatchObject({
      village_query: 'Por',
      category: 'dairy',
      margin: 100000,
    });
    expect(parseVoiceFallback('मुझे ५० हजार में किराना दुकान खोलनी है')).toMatchObject({
      category: 'retail',
      margin: 50000,
    });
    expect(parseVoiceFallback('મારે ૧ લાખ રૂપિયામાં સિલાઈનું કામ કરવું છે')).toMatchObject({
      category: 'textiles',
      activity: 'make',
      margin: 100000,
    });
    expect(parseVoiceFallback('Power pickle shop 15,000 and three shops')).toMatchObject({
      village_query: 'Por',
      category: 'other',
      business_name: 'pickle shop',
      margin: 15000,
      shops_user_count: 3,
    });
  });

  it('uses Gemini extraction when available and falls back cleanly on error', async () => {
    const fakeAsk = vi.fn().mockResolvedValue({
      village_query: 'Por',
      category: 'other',
      business_name: 'pickle making',
      activity: 'make',
      margin: 75000,
      shops_user_count: 3,
      detected_language: 'en',
    });
    const ok = await extractVoiceInputs({ transcript: 'Pickle making in Por 75k with 3 shops', language: 'en', askFn: fakeAsk });
    expect(ok.source).toBe('ai');
    expect(ok.village_query).toBe('Por');
    expect(ok.business_name).toBe('pickle making');
    expect(ok.margin).toBe(75000);
    expect(ok.shops_user_count).toBe(3);

    const brokenAsk = vi.fn().mockRejectedValue(new Error('Rate limit'));
    const fb = await extractVoiceInputs({ transcript: 'Dairy in Savli 1 lakh', language: 'en', askFn: brokenAsk });
    expect(fb.source).toBe('fallback');
    expect(fb.village_query).toBe('Savli');
    expect(fb.category).toBe('dairy');
    expect(fb.margin).toBe(100000);
  });
});
