import 'server-only';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

async function callWithKey(apiKey, model, prompt, schema, signal) {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseJsonSchema: z.toJSONSchema(schema),
      abortSignal: signal,
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error('Empty response from Gemini');
  }
  return schema.parse(JSON.parse(rawText));
}

/**
 * Calls Gemini Flash with structured JSON output and a strict 20-second timeout.
 * Falls back to GEMINI_BACKUP_API_KEY (from a separate project) on 429/503 if configured.
 */
export async function askGemini({ prompt, schema, timeoutMs = 20000 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const backupKey = process.env.GEMINI_BACKUP_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    try {
      return await callWithKey(apiKey, model, prompt, schema, controller.signal);
    } catch (err) {
      const retryable = err?.status === 429 || err?.status === 503;
      if (retryable && backupKey && backupKey !== apiKey) {
        return await callWithKey(backupKey, model, prompt, schema, controller.signal);
      }
      throw err;
    }
  } finally {
    clearTimeout(timer);
  }
}
