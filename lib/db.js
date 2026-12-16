import 'server-only';
import { createClient } from '@supabase/supabase-js';

let connection = null;

// Connects on first use, not on import, so the app still builds without keys.
export function getDb() {
  if (connection) return connection;

  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    throw new Error('SUPABASE_URL or SUPABASE_SECRET_KEY is missing. Add both to .env.local.');
  }

  // Our users never log in, so there is no session to save or refresh.
  connection = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return connection;
}
