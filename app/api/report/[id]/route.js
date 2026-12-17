import { NextResponse } from 'next/server';
import { loadReport } from '@/lib/advice/save';

export async function GET(_request, context) {
  const { id } = await context.params;
  const outcome = await loadReport(id);

  if (outcome.status !== 200) {
    return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  }
  return NextResponse.json(outcome.report, { status: 200 });
}
