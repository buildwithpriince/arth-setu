import { askGemini, buildFacts, checkText, fillBlanks } from '@/lib/advice';
import { answerChat } from '@/lib/chat';
import { compareSchemes } from '@/lib/schemes';

const chatDependencies = { askGemini, buildFacts, checkText, fillBlanks, compareSchemes };

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  const { status, body } = await answerChat(payload, chatDependencies);
  return Response.json(body, { status });
}
