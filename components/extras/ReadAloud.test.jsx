import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { chatText } from '@/lib/chat/messages.js';
import { translate } from '@/components/language/translate.js';
import en from '@/messages/en/screens.json';
import hi from '@/messages/hi/screens.json';
import gu from '@/messages/gu/screens.json';
import { buildPlan } from '@/lib/finance/plan.js';
import examples from '@/data/demo-cases.json';
import ReadAloud from './ReadAloud.jsx';

let language, speech, voices, speaking, cleanup, effectLanguage, unsubscribe;

vi.mock('react', async (importOriginal) => ({
  ...await importOriginal(),
  useCallback: (callback) => callback,
  useRef: () => active,
  useState: () => [speaking, (value) => { speaking = value; }],
  useEffect: (effect, [nextLanguage]) => {
    if (nextLanguage === effectLanguage) return;
    cleanup?.();
    cleanup = effect();
    effectLanguage = nextLanguage;
  },
  useSyncExternalStore: (subscribe, snapshot) => {
    unsubscribe ??= subscribe(vi.fn());
    return snapshot();
  },
}));

vi.mock('@/components/language/useLanguage', () => ({
  useLanguage: (file) => ({ language, t: (key, values) => {
    if (file === 'chat') return chatText(language, key, values);
    if (file === 'screens') return translate({ en, hi, gu }, language, key, values);
    return key;
  } }),
}));

const plan = buildPlan(examples.find(({ id }) => id === 'shop-ramesh').inputs);
const active = { current: null };
const render = (inputs = plan) => ReadAloud({ plan: inputs });

beforeEach(() => {
  language = 'gu';
  voices = [];
  speaking = false;
  active.current = null;
  speech = Object.assign(new EventTarget(), {
    getVoices: vi.fn(() => voices), speak: vi.fn(), cancel: vi.fn(),
  });
  vi.stubGlobal('window', { speechSynthesis: speech });
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
});

afterEach(() => {
  cleanup?.();
  unsubscribe?.();
  cleanup = effectLanguage = unsubscribe = undefined;
  vi.unstubAllGlobals();
});

test('stays hidden without speech support or a voice that can say the language', () => {
  expect(render()).toBeNull();
  voices = [{ lang: 'en-IN' }, { lang: 'en-US' }];
  expect(render()).toBeNull();
  delete window.speechSynthesis;
  expect(render()).toBeNull();
});

test('reads Gujarati with a Hindi voice, in Hindi letters, when there is no Gujarati voice', () => {
  const hindi = { lang: 'hi-IN' };
  voices = [{ lang: 'en-IN' }, hindi];
  render().props.onClick();
  const [{ text, voice }] = speech.speak.mock.calls[0];
  expect(voice).toBe(hindi);
  expect(text).not.toMatch(/[઀-૿]/);
  expect(text).toMatch(/[ऀ-ॿ]/);
});

test('handles a delayed matching voice and toggles a native button from Listen to Stop', () => {
  const subscribe = vi.spyOn(speech, 'addEventListener');
  expect(render()).toBeNull();
  const voice = { lang: 'gu-IN' };
  voices = [{ lang: 'hi-IN' }, voice];
  speech.dispatchEvent(new Event('voiceschanged'));
  expect(subscribe.mock.calls.find(([event]) => event === 'voiceschanged')[1]).toHaveBeenCalledOnce();
  const button = render();
  expect(button).toMatchObject({ type: 'button', props: { type: 'button', children: 'listen_advice' } });
  button.props.onClick();
  expect(speech.speak).toHaveBeenCalledWith(expect.objectContaining({ voice, lang: 'gu-IN' }));
  const stop = render();
  expect(stop.props.children).toBe('stop_listening');
  speech.cancel.mockClear();
  stop.props.onClick();
  expect(speech.cancel).toHaveBeenCalledOnce();
  expect(render().props.children).toBe('listen_advice');
});

test('cancels its active speech on language change and on unmount', () => {
  voices = [{ lang: 'gu-IN' }, { lang: 'hi-IN' }];
  render().props.onClick();
  speech.cancel.mockClear();
  language = 'hi';
  render();
  expect(speech.cancel).toHaveBeenCalledOnce();
  render().props.onClick();
  speech.cancel.mockClear();
  cleanup();
  expect(speech.cancel).toHaveBeenCalledOnce();
});

test('uses the existing sales guidance and skips missing amounts', () => {
  language = 'en';
  voices = [{ lang: 'en-IN' }];
  render({ loan_amount: null, sales_target: null, affordability: null }).props.onClick();
  expect(speech.speak.mock.calls[0][0].text).toBe('Enter what you keep from every 100 rupees sold. Add your costs every month.');
});

test('keeps a known daily target when the monthly target and safer amount are missing', () => {
  language = 'en';
  voices = [{ lang: 'en-IN' }];
  const partial = {
    ...plan,
    sales_target: { ...plan.sales_target, minimum_monthly_sales: null },
    affordability: { ...plan.affordability, safer_loan_amount: null },
  };
  render(partial).props.onClick();
  const [{ text }] = speech.speak.mock.calls[0];
  expect(text).toContain('Sell about 2437 rupees a day');
  expect(text).not.toMatch(/\b0 rupees\b|a month|safer amount/);
});

test.each(['en', 'hi', 'gu'])('the sample summary uses approved words in %s', (code) => {
  language = code;
  voices = [{ lang: `${code}-IN` }];
  render().props.onClick();
  const [{ text }] = speech.speak.mock.calls[0];
  expect(text).toContain(chatText(language, 'ready_status_tight'));
  expect(text).not.toMatch(/\b(?:moratorium|EMI|principal|DSCR|SWOT|margin|break-even|working capital|capital expenditure|leverage|synergy|market penetration|lakh|crore|thousand)\b|लाख|करोड़|हजार|લાખ|કરોડ|હજાર/i);
  expect(text).toContain('99829');
});
