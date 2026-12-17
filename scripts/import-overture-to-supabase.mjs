import fs from "node:fs";
import readline from "node:readline";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SECRET_KEY;
const CSV_PATH = process.argv[2] || "overture_gujarat_filtered.csv";
const BATCH_SIZE = 1000;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
});

function parseCsvLine(line) {
  const fields = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      fields.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

async function flush(batch, total) {
  const { error } = await supabase
    .from("shops")
    .upsert(batch, { onConflict: "osm_id" });
  if (error) {
    throw new Error(`Upsert failed at ~${total}: ${error.message}`);
  }
}

async function main() {
  const rl = readline.createInterface({
    input: fs.createReadStream(CSV_PATH, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });

  let headers = null;
  let batch = [];
  let total = 0;

  for await (const line of rl) {
    if (!line) continue;
    const cols = parseCsvLine(line);
    if (!headers) {
      headers = cols;
      continue;
    }

    const row = Object.fromEntries(headers.map((h, i) => [h, cols[i] ?? ""]));
    batch.push({
      osm_id: `overture:${row.id}`,
      name: row.name,
      category: row.category,
      raw_type: row.type || null,
      lat: Number(row.lat),
      lon: Number(row.lon),
      confidence: row.confidence ? Number(row.confidence) : null,
      source: row.source || "overture",
    });

    if (batch.length >= BATCH_SIZE) {
      await flush(batch, total);
      total += batch.length;
      batch = [];
      if (total % 10000 === 0) console.log(`Imported ${total} rows...`);
    }
  }

  if (batch.length > 0) {
    await flush(batch, total);
    total += batch.length;
  }

  console.log(`Done! Imported ${total} rows into shops.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
