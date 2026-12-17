const KM_PER_DEGREE = 111;
const MAP_KM = 15;
const RADIUS_KM = 10;
const NEAREST = 5;
const MAX_NAMES = 11;
const KM_PER_LETTER = 0.48;
// The space the chosen village's dot and name take up.
const CENTRE_BOX = { left: -3, right: 3, north: 0 };

// Over 15 km the earth is almost flat, so kilometres east and north are close enough.
function placeAround(centre, village) {
  const east = (village.lon - centre.lon) * KM_PER_DEGREE * Math.cos((centre.lat * Math.PI) / 180);
  const north = (village.lat - centre.lat) * KM_PER_DEGREE;
  return { code: village.code, name: village.name, east, north, km: Math.hypot(east, north) };
}

// Names only villages with free space around them, so the words never cover each other.
function nameSome(places) {
  const taken = [CENTRE_BOX];
  for (const place of places) {
    const box = { ...place, left: place.east, right: place.east + 1 + place.name.length * KM_PER_LETTER };
    const isFree = taken.every((other) => {
      const space = other === CENTRE_BOX ? 2.6 : 1.4;
      return Math.abs(other.north - box.north) > space || other.left > box.right || other.right < box.left;
    });
    if (isFree && place.km < RADIUS_KM && box.right < 11 && taken.length <= MAX_NAMES) taken.push(box);
  }
  return new Set(taken.map((box) => box.code));
}

// Everything the map and the facts beside it need. Both counts include the village itself.
export function villagesAround(villages, centre) {
  const places = villages
    .filter((village) => village.code !== centre.code)
    .map((village) => placeAround(centre, village))
    .filter((place) => place.km < MAP_KM)
    .sort((a, b) => a.km - b.km);
  const named = nameSome(places);
  const countWithin = (km) => places.filter((place) => place.km <= km).length + 1;
  return {
    name: centre.name,
    within5: countWithin(5),
    within10: countWithin(RADIUS_KM),
    nearest: places.slice(0, NEAREST),
    dots: places.map((place) => ({
      ...place, near: place.km <= RADIUS_KM, label: named.has(place.code) ? place.name : null,
    })),
  };
}
