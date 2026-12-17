import { readVillages } from '@/components/home/villages';
import FullReport from '@/components/report/FullReport';

// Everything on one page, in the order a bank or agency asks about it.
export default function Page() {
  return <FullReport villages={readVillages()} />;
}
