import sample from '@/contracts/chat.response.json';

// Sample data until the real code is merged.
export async function POST() {
  return Response.json(sample);
}
