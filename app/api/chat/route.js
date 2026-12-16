import { answerChat } from '@/lib/chat';

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  const { status, body } = await answerChat(payload);
  return Response.json(body, { status });
}
