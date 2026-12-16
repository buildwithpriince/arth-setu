import { buildPlan, planInput } from '@/lib/finance';

export async function POST(request) {
  // A body that is not JSON becomes null, and the check below then answers with 400.
  const body = await request.json().catch(() => null);
  const checked = planInput.safeParse(body);

  if (!checked.success) {
    return Response.json({ error: checked.error.issues[0].message }, { status: 400 });
  }
  return Response.json(buildPlan(checked.data));
}
