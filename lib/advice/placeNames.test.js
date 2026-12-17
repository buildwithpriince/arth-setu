import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { findSpokenName } = await import('./placeNames.js');
const { extractVoiceInputs, parseVoiceFallback } = await import('./voice.js');
const heard = (text) => parseVoiceFallback(text).village_query;

describe('village names said in Gujarati and Hindi, without AI', () => {
  it.each([
    ['પોરમાં ડેરી એક લાખ રૂપિયા', 'Por'], ['વડોદરામાં રિપેરિંગની દુકાન 75000', 'Vadodara'],
    ['મારું ગામ ઇટોલા છે અને મારે કરિયાણાની દુકાન કરવી છે', 'Itola'], ['સાવલી ગામમાં સિલાઈ કામ ૫૦ હજાર', 'Savli'],
    ['પાદરામાં ડેરી', 'Padra'], ['ડભોઈમાં દરજી કામ', 'Dabhoi'], ['વાઘોડિયામાં મારે ડેરી કરવી છે', 'Vaghodia'],
    ['ભાદરવામાં ડેરી', 'Bhadarva'], ['કાયાવરોહણ માં લોટની ઘંટી', 'Kayavarohan'], ['પોર, વડોદરા', 'Por'],
    ['છાણીમાં ડેરી', 'Chhani'], ['ઉંડેરામાં રિપેરિંગ', 'Undera'], ['गोत्री में किराना', 'Gotri'], ['Chhani, Vadodara', 'Chhani'],
    ['सावली में डेयरी', 'Savli'], ['वडोदरा में किराना दुकान', 'Vadodara'],
  ])('reads "%s"', (text, village) => expect(heard(text)).toBe(village));

  it.each([
    'મારે ડેરી કરવી છે અને મારી પાસે એક લાખ રૂપિયા બચત છે', 'હું લોટની ઘંટી શરૂ કરવા માંગુ છું', 'મારી પાસે બે ભેંસ છે',
    'મને સિલાઈ કામ માટે લોન જોઈએ', 'આસપાસ ત્રણ દુકાનો છે', 'मुझे किराना दुकान खोलनी है, मेरे पास पचास हजार रुपये हैं',
    'મારે ચાની દુકાન કરવી છે', 'કોટ સીવવાનું કામ', 'मुझे चाय की दुकान खोलनी है', 'મારી વાડીમાં દૂધ',
    'સુરતમાં ડેરી', 'અમદાવાદમાં દુકાન', 'રાજકોટમાં ઘંટી', 'આણંદમાં ડેરી', 'ભરૂચમાં ડેરી',
  ])('finds no village of ours in "%s"', (text) => expect(heard(text)).toBeNull());

  it('gives nothing when two different names sound the same', () => {
    expect(findSpokenName('રામપુરા', ['Rampura', 'Rampur'], [])).toBe('Rampura');
    expect(findSpokenName('રામપુર', ['Rampura', 'Rampur'], [])).toBe('Rampur');
    expect(findSpokenName('મોતીપુરા', ['Motipura', 'Moti Pura'], [])).toBeNull();
  });
});

describe('when the AI is busy or answers in Gujarati letters', () => {
  const answer = { village_query: 'પોર', category: 'dairy', business_name: null, activity: null, margin: null, shops_user_count: null };
  it('asks once more after a quick failure', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const askFn = vi.fn().mockRejectedValueOnce(new Error('busy')).mockResolvedValue({ ...answer, village_query: 'Savli' });
    expect(await extractVoiceInputs({ transcript: 'સાવલીમાં ડેરી', language: 'gu', askFn })).toMatchObject({ village_query: 'Savli', source: 'ai' });
    expect(askFn).toHaveBeenCalledTimes(2);
  });
  it('uses the English spelling of the village', async () => {
    const result = await extractVoiceInputs({ transcript: 'પોરમાં ડેરી', language: 'gu', askFn: async () => answer });
    expect(result.village_query).toBe('Por');
  });
});
