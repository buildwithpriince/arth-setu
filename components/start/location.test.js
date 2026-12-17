import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { findMyPlace } from './location';

const PERMISSION_DENIED = 1;
const TIMEOUT = 3;
const problem = (code) => ({ code, PERMISSION_DENIED, message: 'pretend' });
const at = (accuracy) => ({ coords: { latitude: 22.363, longitude: 73.168, accuracy } });

// Each answer is used once, in order.
function phoneGives(...answers) {
  const getCurrentPosition = vi.fn((found, failed) => {
    const answer = answers.shift();
    if (answer.coords) found(answer);
    else failed(answer);
  });
  vi.stubGlobal('navigator', { geolocation: { getCurrentPosition } });
  return getCurrentPosition;
}

beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('asks for a new and exact position', async () => {
  const ask = phoneGives(at(20));
  expect(await findMyPlace()).toEqual({ lat: 22.363, lon: 73.168, isRough: false });
  expect(ask.mock.calls[0][2]).toMatchObject({ enableHighAccuracy: true, maximumAge: 0 });
});

it('says when the position is rough', async () => {
  phoneGives(at(5000));
  expect((await findMyPlace()).isRough).toBe(true);
});

it('tries once more without GPS when the exact position takes too long', async () => {
  const ask = phoneGives(problem(TIMEOUT), at(800));
  expect(await findMyPlace()).toMatchObject({ lat: 22.363 });
  expect(ask).toHaveBeenCalledTimes(2);
});

it('does not ask again when the user says no', async () => {
  const ask = phoneGives(problem(PERMISSION_DENIED));
  expect(await findMyPlace()).toBeNull();
  expect(ask).toHaveBeenCalledTimes(1);
});

it('gives nothing on a phone without location', async () => {
  vi.stubGlobal('navigator', {});
  expect(await findMyPlace()).toBeNull();
});
