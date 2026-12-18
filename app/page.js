import { readAllPlaces } from '@/components/home/villages';
import Questions from '@/components/start/Questions';
import demoCases from '@/data/demo-cases.json';

// One real village from four different blocks, for a one-tap start.
const QUICK_VILLAGES = ['519787', '521058', '521149', '521017'];

// The village list is read while building and sent with the page.
// Searching then works at once, even on a slow connection.
export default function Page() {
  const villages = readAllPlaces();
  const findVillage = (code) => villages.find((village) => village.code === code);
  return (
    <Questions
      villages={villages}
      quickVillages={QUICK_VILLAGES.map(findVillage)}
      examples={demoCases.map(({ id, name, inputs }) => ({
        id, name, inputs, village: findVillage(inputs.village_code),
      }))}
    />
  );
}
