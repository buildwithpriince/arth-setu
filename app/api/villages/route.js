import sample from '@/contracts/villages.response.json';

// Sample data until the real code is merged.
export async function GET() {
  return Response.json(sample);
}
