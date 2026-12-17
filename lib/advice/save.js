import { z } from 'zod';
import { getDb } from '@/lib/db';

const UuidShape = z.string().uuid();

/**
 * Saves a generated report to Supabase `reports` table.
 * Returns the new UUID, or null if Supabase is unconfigured or fails.
 */
export async function saveReport({ language, inputs, result, dbFn = getDb }) {
  try {
    const db = dbFn();
    const { data, error } = await db
      .from('reports')
      .insert({ language, inputs, result })
      .select('id')
      .single();

    if (error || !data?.id) {
      return null;
    }
    return data.id;
  } catch {
    return null;
  }
}

/**
 * Loads a saved report by UUID from Supabase `reports` table.
 * Validates UUID format first so bad links return 400 clearly.
 */
export async function loadReport(id, { dbFn = getDb } = {}) {
  const parsed = UuidShape.safeParse(id);
  if (!parsed.success) {
    return { status: 400, error: 'Invalid report link' };
  }

  try {
    const db = dbFn();
    const { data, error } = await db
      .from('reports')
      .select('id, result')
      .eq('id', parsed.data)
      .maybeSingle();

    if (error) {
      return { status: 500, error: 'Could not load report' };
    }
    if (!data?.result) {
      return { status: 404, error: 'Report not found' };
    }
    return { status: 200, report: { ...data.result, report_id: data.id } };
  } catch {
    return { status: 500, error: 'Report storage is unavailable' };
  }
}
