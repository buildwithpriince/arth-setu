// Temporary sample for the chat preview. Delete when P6 connects the chat route.
import sample from '@/contracts/chat.response.json';

const PREVIEW_DELAY_MS = 300;

export async function sampleTypedReply() {
  // Let the preview show its waiting state with a local reply.
  await new Promise((resolve) => setTimeout(resolve, PREVIEW_DELAY_MS));
  return { source: sample.source, text: sample.reply, sample: true };
}
