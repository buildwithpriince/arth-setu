import 'server-only';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

/**
 * Calls Gemini Flash with structured JSON output and a strict 20-second timeout.
 * Shared by both the report builder and Jeet's chatbot.
 */
export async function askGemini({ prompt, schema, timeoutMs = 20000 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing');
  }

  const ai = new GoogleGenAI({ apiKey });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: z.toJSONSchema(schema),
        abortSignal: controller.signal,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Empty response from Gemini');
    }
    return schema.parse(JSON.parse(rawText));
  } finally {
    clearTimeout(timer);
  }
}
