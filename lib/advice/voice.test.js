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
    const fb = await extractVoiceInputs({ transcript: 'Dairy in Itola 1 lakh', language: 'en', askFn: brokenAsk });
    expect(fb.source).toBe('fallback');
    expect(fb.village_query).toBe('Itola');
    expect(fb.category).toBe('dairy');
    expect(fb.margin).toBe(100000);
  });

  it.each([
    ['repair shop in Padra', 'repair'], ['tailor shop', 'textiles'], ['flour mill shop', 'mill'],
    ['सिलाई की दुकान', 'textiles'], ['kirana shop', 'retail'], ['a shop with 1 million', null],
  ])('finds the business in "%s"', (text, category) => {
    expect(parseVoiceFallback(text).category).toBe(category);
  });

  it.each([
    ['dairy, 10 lakh loan and 50 thousand savings', 50000], ['50 thousand savings, loan of 10 lakh', 50000],
    ['पोर में एक लाख से डेयरी', 100000], ['પોરમાં એક લાખથી ડેરી', 100000], ['10 लाख का लोन', null],
    ['kirana with 1,50,000 rupees', 150000], ['I have 2 shops near me', null],
  ])('finds the savings in "%s"', (text, margin) => {
    expect(parseVoiceFallback(text).margin).toBe(margin);
  });

  it('does not turn a town we do not have into a village', () => {
    expect(parseVoiceFallback('dairy in Anand').village_query).toBeNull();
  });
});
