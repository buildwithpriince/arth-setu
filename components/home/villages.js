import { readFileSync } from 'node:fs';

const KM_PER_DEGREE = 111;
const MAP_KM = 15;
const RADIUS_KM = 10;
const MAX_NAMES = 11;
const KM_PER_LETTER = 0.48;
// The space our shop drawing and its name take up.
const SHOP = { left: -3, right: 3, north: 0 };

// Columns: village_code, name, block, lat, lon.
export function readVillages() {
  const rows = readFileSync('data/villages_vadodara.csv', 'utf8').trim().split(/\r?\n/).slice(1);
  return rows.map((row) => {
    const [code, name, block, lat, lon] = row.split(',');
    // "(CT)" is a census mark that means nothing to our users.
    return { code, name: name.replace(/ \(.*\)/, ''), block, lat: Number(lat), lon: Number(lon) };
  });
}

// Over 15 km the earth is almost flat, so kilometres east and north are close enough.
function placeAround(centre, village) {
  const east = (village.lon - centre.lon) * KM_PER_DEGREE * Math.cos((centre.lat * Math.PI) / 180);
  const north = (village.lat - centre.lat) * KM_PER_DEGREE;
  return { name: village.name, east, north, km: Math.hypot(east, north) };
}

// Names only villages with free space around them, so the words never cover each other.
function nameSome(places) {
  const taken = [SHOP];
  for (const place of places) {
    const box = { ...place, left: place.east, right: place.east + 1 + place.name.length * KM_PER_LETTER, place };
    const isFree = taken.every((other) => {
      const space = other === SHOP ? 2.6 : 1.4;
      return Math.abs(other.north - box.north) > space || other.left > box.right || other.right < box.left;
    });
    if (isFree && place.km < RADIUS_KM && box.right < 11 && taken.length <= MAX_NAMES) taken.push(box);
  }
  return new Set(taken.map((box) => box.place));
}

const round = (km) => Math.round(km * 10) / 10;

// Runs while building, so phones get a few dots and not the whole village list.
export function villagesAround(codes) {
  const villages = readVillages();
  return codes.map((code) => {
    const centre = villages.find((village) => village.code === code);
    const places = villages
      .filter((village) => village !== centre)
      .map((village) => placeAround(centre, village))
      .filter((place) => place.km < MAP_KM)
      .sort((a, b) => a.km - b.km);
    const names = nameSome(places);
    return {
      name: centre.name,
      // Both counts include the village itself.
      within5: places.filter((place) => place.km <= 5).length + 1,
      within10: places.filter((place) => place.km <= RADIUS_KM).length + 1,
      dots: places.map((place) => ({
        east: round(place.east),
        north: round(place.north),
        near: place.km <= RADIUS_KM,
        name: names.has(place) ? place.name : null,
      })),
    };
  });
}
