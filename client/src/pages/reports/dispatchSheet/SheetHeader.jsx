import { LayoutGrid } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';
import DateSelector from '../../../components/DateSelector';

export default function SheetHeader({
  data,
  loading,
  activeCount,
  grandTotalAll,
  date,
  setDate,
  setSelectedSpId,
  setCollapsedBrands,
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-6 py-3.5 bg-emerald-800 flex-shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <LayoutGrid size={17} className="text-emerald-300 flex-shrink-0" />
        <div className="min-w-0">
          <h1 className="text-sm font-bold text-white leading-tight">Daily Dispatch Sheet</h1>
          {data && !loading && (
            <p className="text-emerald-300 text-xs tabular-nums">
              {activeCount} active · {formatCurrency(grandTotalAll)}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <DateSelector date={date} onChange={d => { setDate(d); setSelectedSpId(null); setCollapsedBrands({}); }} dark />
      </div>
    </div>
  );
}
