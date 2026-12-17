import Schemes from '@/components/home/Schemes';
import comparison from '@/contracts/compare.response.json';

// One agreed example until Jeet's comparison is merged. Then it uses the visitor's own answers.
export default function Page() {
  return <Schemes options={comparison.options} />;
}
