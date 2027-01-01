import { Package } from 'lucide-react';
import DateSelector from '../../../components/DateSelector';

export default function ReceiptHeader({
  activeBrand,
  date,
  setDate,
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800">
      <div className="flex items-center gap-2.5">
        <Package size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">
            {activeBrand ? `${activeBrand.name} Stock Receipt` : 'Stock Receipt'}
          </h1>
          <p className="text-emerald-300 text-xs">Enter quantities received from dairy</p>
        </div>
      </div>
      <DateSelector date={date} onChange={setDate} dark />
    </div>
  );
}
