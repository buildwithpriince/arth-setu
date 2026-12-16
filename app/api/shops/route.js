import sample from '@/contracts/shops.response.json';

// Sample data until the real code is merged.
export async function GET() {
  return Response.json(sample);
}
