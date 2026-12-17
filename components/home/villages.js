import { readFileSync } from 'node:fs';

function readRows(file) {
  const rows = readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1);
  return rows.map((row) => row.split(','));
}

// Census villages only. Counts such as "villages within 10 km" use this list.
// Columns: village_code, name, block, lat, lon.
export function readVillages() {
  return readRows('data/villages_vadodara.csv').map(([code, name, block, lat, lon]) => (
    // "(CT)" is a census mark that means nothing to our users.
    { code, name: name.replace(/ \(.*\)/, ''), block, lat: Number(lat), lon: Number(lon) }
  ));
}

// Towns and city areas, such as Chhani, that the census village list leaves out.
// Columns: place_code, name, block, lat, lon, kind, source, found_by.
export function readExtraPlaces() {
  return readRows('data/places_vadodara.csv').map(([code, name, block, lat, lon, kind]) => (
    { code, name, block, lat: Number(lat), lon: Number(lon), kind }
  ));
}

// Every place a person can choose.
export function readAllPlaces() {
  return [...readVillages(), ...readExtraPlaces()];
}
