import { readVillages } from '@/components/home/villages';
import Questions from '@/components/start/Questions';

// The village list is read while building and sent with the page.
// Searching then works at once, even on a slow connection.
export default function Page() {
  return <Questions villages={readVillages()} />;
}
