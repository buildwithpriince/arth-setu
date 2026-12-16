import sample from '@/contracts/report.response.json';

// Sample data until the real code is merged.
export async function GET() {
  return Response.json(sample);
}
