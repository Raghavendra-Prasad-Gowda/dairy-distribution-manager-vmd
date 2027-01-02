import { ALL } from './shared';
import { OverallPanel } from './OverallPanel';
import { SalespersonPanel } from './SalespersonPanel';

export default function ProfitDetail({ selected, salesperson, data, totals }) {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-100 p-4 md:p-6">
      {selected === ALL
        ? <OverallPanel daily={data?.daily ?? []} totals={totals} />
        : <SalespersonPanel sp={salesperson} />}
    </div>
  );
}
