import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const csvPath = process.argv[2] || 'data/villages_vadodara.csv';
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase URL or key in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const lines = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/).filter(Boolean);
const headers = lines[0].split(',').map((h) => h.trim());

const rows = [];
for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    const record = Object.fromEntries(headers.map((h, idx) => [h, cols[idx] ?? '']));

    const lat = Number.parseFloat(record.lat);
    const lon = Number.parseFloat(record.lon);
    if (!record.village_code || !record.name || Number.isNaN(lat) || Number.isNaN(lon)) {
        continue;
    }

    rows.push({
        village_code: record.village_code,
        name: record.name,
        block: record.block || null,
        district: 'Vadodara',
        lat,
        lon,
    });
}

const BATCH_SIZE = 500;
let imported = 0;

for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
        .from('villages')
        .upsert(batch, { onConflict: 'village_code' });

    if (error) {
        console.error(`Failed at batch ${i / BATCH_SIZE + 1}:`, error.message);
        process.exit(1);
    }
    imported += batch.length;
    console.log(`Upserted ${imported} / ${rows.length} villages...`);
}

console.log(`Done! Upserted ${imported} rows into villages.`);