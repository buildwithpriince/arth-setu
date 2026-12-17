import AreaReport from '@/components/area/AreaReport';
import { readVillages } from '@/components/home/villages';

// The village list is read while building, so the map works for any village the user picks.
export default function Page() {
  return <AreaReport villages={readVillages()} />;
}
