import { Lock } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';

export default function SpRow({ row, selectedSpId, onSelect }) {
  const isSelected = row.salespersonId === selectedSpId;
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(row.salespersonId)}
        className={`w-full text-left px-3 py-2.5 border-l-4 transition-colors ${
          isSelected
            ? 'bg-emerald-50 border-emerald-600'
            : 'border-transparent hover:bg-slate-50 active:bg-slate-100'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <p className={`text-sm font-semibold leading-tight truncate flex-1 ${isSelected ? 'text-emerald-800' : 'text-slate-800'}`}>
            {row.salespersonName}
          </p>
          {row.dispatchId && (
            row.isLocked
              ? <Lock size={10} className="text-slate-400 flex-shrink-0" />
              : row.isSubmitted
              ? <Lock size={10} className="text-emerald-500 flex-shrink-0" />
              : null
          )}
        </div>
        <p className={`text-xs tabular-nums mt-0.5 ${row.totalAmount > 0 ? 'text-emerald-600 font-semibold' : 'text-slate-300'}`}>
          {row.totalAmount > 0 ? formatCurrency(row.totalAmount) : 'No entry'}
        </p>
      </button>
    </li>
  );
}
