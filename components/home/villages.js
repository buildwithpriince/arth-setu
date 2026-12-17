import { readFileSync } from 'node:fs';

// Columns: village_code, name, block, lat, lon.
export function readVillages() {
  const rows = readFileSync('data/villages_vadodara.csv', 'utf8').trim().split(/\r?\n/).slice(1);
  return rows.map((row) => {
    const [code, name, block, lat, lon] = row.split(',');
    // "(CT)" is a census mark that means nothing to our users.
    return { code, name: name.replace(/ \(.*\)/, ''), block, lat: Number(lat), lon: Number(lon) };
  });
}
