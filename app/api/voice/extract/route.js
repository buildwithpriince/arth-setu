import { NextResponse } from 'next/server';
import { z } from 'zod';
import { extractVoiceInputs } from '@/lib/advice/voice';

const VoiceInput = z.object({
  transcript: z.string().trim().min(1).max(500),
  language: z.enum(['en', 'hi', 'gu']).default('en'),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = VoiceInput.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid voice transcript' }, { status: 400 });
    }

    const extracted = await extractVoiceInputs(parsed.data);
    return NextResponse.json(extracted, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Could not read voice input' }, { status: 500 });
  }
}
