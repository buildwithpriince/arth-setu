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
    expect(parseVoiceFallback('Pickle shop in Por 15,000 and three shops')).toMatchObject({
      village_query: 'Por',
      category: null,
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

  it.each([
    ['a phone shop in Itola', null], ['I want to open one shop', null], ['मुझे एक दुकान खोलनी है', null],
    ['3 similar shops nearby', 3], ['पास में तीन दुकानें हैं', 3], ['નજીકમાં ત્રણ દુકાનો છે', 3],
  ])('counts the similar shops in "%s"', (text, shops) => {
    expect(parseVoiceFallback(text).shops_user_count).toBe(shops);
  });

  it.each(['I am poor and want a dairy', 'power tools repair shop'])('does not hear a village in "%s"', (text) => {
    expect(parseVoiceFallback(text).village_query).toBeNull();
  });

  it('never keeps the sentence as a business name, because it can hold a person\'s name', async () => {
    const transcript = 'my name is Ramesh and I want a tea stall with 50000';
    expect(parseVoiceFallback(transcript).business_name).toBeNull();
    const nothing = { village_query: null, category: 'other', business_name: null, activity: null, margin: null, shops_user_count: null };
    const merged = await extractVoiceInputs({ transcript, askFn: async () => nothing });
    expect(merged).toMatchObject({ source: 'ai', business_name: null, margin: 50000 });
  });

  it.each([
    ['Vadodara and business is repair and my savings are 75000', 'Vadodara'], ['dairy in Savli', 'Savli'], ['dairy in Por, Vadodara', 'Por'],
  ])('hears the place in "%s"', (text, place) => {
    expect(parseVoiceFallback(text).village_query).toBe(place);
  });

  it('does not turn a town we do not have into a village', () => {
    expect(parseVoiceFallback('dairy in Anand').village_query).toBeNull();
  });
});
