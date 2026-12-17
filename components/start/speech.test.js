import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { listen } from './speech';

let mic;
const onPhone = (userAgent) => {
  vi.stubGlobal('navigator', { userAgent });
  vi.stubGlobal('window', { webkitSpeechRecognition: class { constructor() { mic = this; } start() {} stop() { this.onend(); } } });
};
const hear = (...parts) => mic.onresult({ results: parts.map((transcript) => [{ transcript }]) });
const start = () => {
  const onDone = vi.fn();
  const stop = listen('gu-IN', { onText: vi.fn(), onDone });
  return { onDone, stop };
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('listens in the chosen language, and stops after a long silence', () => {
  onPhone('Windows');
  const { onDone } = start();
  hear('પોરમાં', 'ડેરી');
  vi.advanceTimersByTime(8000);
  expect(mic).toMatchObject({ lang: 'gu-IN', continuous: true });
  expect(onDone).toHaveBeenCalledWith({ text: 'પોરમાં ડેરી', problem: null });
});

it('stops at the first pause on Android, where Chrome repeats words', () => {
  onPhone('Linux; Android 15');
  start();
  expect(mic.continuous).toBe(false);
});

it.each([['not-allowed', 'blocked'], ['language-not-supported', 'failed'], ['network', 'failed'], ['no-speech', 'silent']])(
  'tells the user about %s', (error, problem) => {
    onPhone('Android');
    const { onDone } = start();
    mic.onerror({ error });
    mic.onend();
    expect(onDone).toHaveBeenCalledExactlyOnceWith({ text: '', problem });
  },
);

it('gives null when the browser cannot listen', () => {
  vi.stubGlobal('window', {});
  expect(listen('gu-IN', {})).toBeNull();
});
