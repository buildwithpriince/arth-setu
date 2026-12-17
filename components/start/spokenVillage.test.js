import { afterEach, expect, it, vi } from 'vitest';
import { findSpokenVillage } from './spokenVillage';

const POR = { code: '1', name: 'Por', lat: 22.13, lon: 73.18 };
const VILLAGES = [POR, { code: '2', name: 'Rampura' }, { code: '3', name: 'Rampura' }];
const VADODARA = { code: 'osm_N_1', name: 'Vadodara' };
const searchGives = (villages) => vi.stubGlobal('fetch', vi.fn(async () => Response.json({ villages })));

afterEach(() => vi.unstubAllGlobals());

it('finds a village in our list without asking the server', async () => {
  searchGives([]);
  expect(await findSpokenVillage(VILLAGES, ' por ')).toBe(POR);
  expect(fetch).not.toHaveBeenCalled();
});

it('finds a town that only the search knows', async () => {
  searchGives([VADODARA, { code: 'x', name: 'Vadodara Rural' }]);
  expect(await findSpokenVillage(VILLAGES, 'Vadodara')).toEqual(VADODARA);
});

it('never guesses between places with the same name, or from a part of a name', async () => {
  searchGives([{ code: 'a', name: 'Padra' }, { code: 'b', name: 'Padra' }, { code: 'c', name: 'Anandpuri' }]);
  expect(await findSpokenVillage(VILLAGES, 'Rampura')).toBeNull();
  expect(await findSpokenVillage(VILLAGES, 'Padra')).toBeNull();
  expect(await findSpokenVillage(VILLAGES, 'Anand')).toBeNull();
});

it('picks the town near our villages when another one is far away', async () => {
  const near = { code: 'a', name: 'Padra', lat: 22.15, lon: 73.15 };
  searchGives([{ code: 'b', name: 'Padra', lat: 23.7, lon: 74.1 }, near]);
  expect(await findSpokenVillage(VILLAGES, 'Padra')).toEqual(near);
});

it('gives null when the search fails, so the other answers are still filled', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  expect(await findSpokenVillage(VILLAGES, 'Vadodara')).toBeNull();
});
