import { Fragment } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { formatCurrency, parseLocalDate } from '../../../utils/dateUtils';

const dayLabel = (date) => parseLocalDate(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', weekday: 'short' });

// A manually loaded top-up has no product, quantity or volume: just an amount and who added it.
function TopUpRow({ it, isSuperAdmin, setDeleteTopUpTarget }) {
  return (
    <tr className="border-b border-slate-50 bg-teal-50/40 hover:bg-teal-50/70 transition-colors">
      <td className="px-3 py-2 border-r border-slate-100 whitespace-nowrap" />
      <td className="px-3 py-2 border-r border-slate-100" colSpan={2}>
        <span className="text-xs font-semibold text-teal-800">{it.productName}</span>
        {(it.notes || it.createdBy) && (
          <span className="ml-1.5 text-[10px] text-slate-400">
            {[it.notes, it.createdBy && `by ${it.createdBy}`].filter(Boolean).join(' · ')}
          </span>
        )}
      </td>
      <td className="px-3 py-2 text-right border-r border-slate-100">
        <span className="text-xs text-slate-300">—</span>
      </td>
      <td className="px-3 py-2 text-right border-r border-slate-100">
        <span className="text-xs tabular-nums font-bold text-teal-700">{formatCurrency(it.depositAmount)}</span>
      </td>
      <td className="px-3 py-2 text-right">
        {isSuperAdmin && it.id != null && (
          <button
            onClick={() => setDeleteTopUpTarget(it)}
            className="text-[10px] font-semibold text-red-500 hover:text-red-700"
          >
            Delete
          </button>
        )}
      </td>
    </tr>
  );
}

function ItemRow({ it }) {
  const unit    = it.unitType === 'gram' ? 'kg' : 'L';
  const sizeStr = it.unitType === 'gram' ? `${it.unitSize}g` : `${it.unitSize}ml`;
  const volCell = <span className="text-xs tabular-nums font-medium text-slate-700">{it.volumeOrWeight.toFixed(2)} {unit}</span>;

  return (
    <tr className="border-b border-slate-50 hover:bg-emerald-50/40 transition-colors">
      <td className="px-3 py-2 border-r border-slate-100 whitespace-nowrap" />
      <td className="px-3 py-2 border-r border-slate-100">
        <span className="text-xs font-semibold text-slate-800">{it.productName}</span>
        <span className="ml-1.5 text-[10px] text-slate-400">{sizeStr}</span>
      </td>
      <td className="px-3 py-2 text-right border-r border-slate-100">
        <span className="text-xs tabular-nums text-slate-600">{it.quantity}</span>
      </td>
      <td className="px-3 py-2 text-right border-r border-slate-100">
        {volCell}
      </td>
      <td className="px-3 py-2 text-right border-r border-slate-100">
        <span className="text-xs tabular-nums font-bold text-emerald-700">{formatCurrency(it.depositAmount)}</span>
      </td>
      <td className="px-3 py-2 text-right">
        <span className="text-xs text-slate-200">—</span>
      </td>
    </tr>
  );
}

function SummaryRow({ row, isCollapsed, toggleRow }) {
  const dateStr = dayLabel(row.date);
  return (
    <tr
      className="border-b border-slate-100 cursor-pointer hover:bg-emerald-50/30 transition-colors"
      onClick={() => toggleRow(row.date)}
    >
      <td className="px-3 py-2.5 border-r border-slate-100 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          {isCollapsed
            ? <ChevronRight size={13} className="text-slate-400 flex-shrink-0" />
            : <ChevronDown  size={13} className="text-slate-400 flex-shrink-0" />
          }
          <span className="text-xs font-bold text-slate-700">{dateStr}</span>
        </div>
      </td>
      <td colSpan={3} className="px-3 py-2.5 border-r border-slate-100">
        {isCollapsed && (
          <span className="text-xs text-slate-400">
            {row.items.length} product{row.items.length !== 1 ? 's' : ''}
          </span>
        )}
      </td>
      <td className="px-3 py-2.5 text-right border-r border-slate-100">
        <span className="text-xs tabular-nums font-bold text-emerald-700">{formatCurrency(row.dailyDeposit)}</span>
      </td>
      <td className="px-3 py-2.5 text-right">
        <span className="text-sm tabular-nums font-bold text-slate-700">{formatCurrency(row.runningTotal)}</span>
      </td>
    </tr>
  );
}

// Grouped by category, keeping the order the server sorted the items in.
function groupByCategory(items) {
  const groups = new Map();
  for (const it of items) {
    if (!groups.has(it.category)) groups.set(it.category, []);
    groups.get(it.category).push(it);
  }
  return Array.from(groups, ([category, catItems]) => ({ category, items: catItems }));
}

export default function DepositDay({ row, isCollapsed, toggleRow, isSuperAdmin, setDeleteTopUpTarget }) {
  if (!(row.dailyDeposit > 0)) {
    const dateStr = dayLabel(row.date);
    return (
      <tr className="border-b border-slate-100">
        <td className="px-3 py-2.5 border-r border-slate-100">
          <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">{dateStr}</span>
        </td>
        <td colSpan={4} className="px-3 py-2.5 border-r border-slate-100">
          <span className="text-xs text-slate-300 italic">No deposit recorded</span>
        </td>
        <td className="px-3 py-2.5 text-right">
          <span className="text-xs tabular-nums text-slate-400">{formatCurrency(row.runningTotal)}</span>
        </td>
      </tr>
    );
  }

  return (
    <>
      <SummaryRow row={row} isCollapsed={isCollapsed} toggleRow={toggleRow} />
      {!isCollapsed && groupByCategory(row.items).map(({ category, items }) => (
        <Fragment key={category}>
          <tr className="border-b border-slate-50">
            <td className="px-3 py-1 border-r border-slate-100 whitespace-nowrap" />
            <td colSpan={5} className="px-3 py-1 bg-slate-50">
              <span className="sticky left-3 inline-block text-[10px] font-bold text-slate-400 uppercase tracking-widest">{category}</span>
            </td>
          </tr>
          {items.map((it, i) => (it.isTopUp
            ? <TopUpRow key={`${it.productName}-${i}`} it={it} isSuperAdmin={isSuperAdmin} setDeleteTopUpTarget={setDeleteTopUpTarget} />
            : <ItemRow key={`${it.productName}-${i}`} it={it} />))}
        </Fragment>
      ))}
    </>
  );
}
