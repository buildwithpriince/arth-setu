import { compareSchemes } from '@/lib/schemes';
import { compareInput } from '@/lib/schemes/input.js';

export async function POST(request) {
  const invalid = { error: 'Check the project cost, your own money and bank interest.' };
  const input = await request.json().catch(() => null);
  const parsed = compareInput.safeParse(input);
  if (!parsed.success) return Response.json(invalid, { status: 400 });
  return Response.json(compareSchemes(parsed.data));
}
