import { formatCurrency } from '../../../utils/dateUtils';

export default function DayBalanceTable({
  billHeader,
  showTopUp,
  billBalanceHeader,
  paidHeader,
  showExcess,
  dayLabel,
  decorated,
  remColor,
  totals,
}) {
  return (
    <table className="min-w-full text-sm border-separate border-spacing-0">
      <thead className="sticky top-0 z-10">
        <tr>
          <th className="bg-emerald-700 px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 sticky left-0 z-20">Salesman</th>
          <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap">{billHeader}</th>
          {showTopUp && <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap">Old Balance Added</th>}
          <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap">Outstanding Balance</th>
          <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap">{billBalanceHeader}</th>
          <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap">{paidHeader}</th>
          {showExcess && (
            <th
              className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap"
              title={`Paid beyond ${dayLabel.toLowerCase()}'s bill — goes to the old outstanding balance.`}
            >
              Excess Paid
            </th>
          )}
          <th
            className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap"
            title={`${dayLabel}'s bill still uncollected. Anything paid beyond it goes to the old outstanding balance.`}
          >
            {dayLabel} Balance
          </th>
          <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">Total Balance</th>
        </tr>
      </thead>
      <tbody>
        {decorated.length === 0 ? (
          <tr>
            <td colSpan={7 + (showTopUp ? 1 : 0) + (showExcess ? 1 : 0)} className="py-10 text-center text-slate-400 text-sm">No salesmen match your search.</td>
          </tr>
        ) : (
          decorated.map((r, idx) => (
            <tr key={r.salespersonId} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
              <td className={`px-4 py-2.5 border-b border-r border-slate-100 sticky left-0 z-[5] ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
                <p className="text-sm font-semibold text-slate-800 leading-tight">{r.salespersonName}</p>
                {r.route && <p className="text-xs text-slate-400 leading-tight mt-0.5">{r.route}</p>}
              </td>
              <td className="px-4 py-2.5 text-center text-sm tabular-nums font-semibold text-blue-600 border-b border-r border-slate-100">
                {r.stock > 0 ? formatCurrency(r.stock) : <span className="text-slate-300">—</span>}
              </td>
              {showTopUp && (
                <td className="px-4 py-2.5 text-center text-sm tabular-nums font-semibold text-amber-600 border-b border-r border-slate-100">
                  {r.topUp !== 0 ? formatCurrency(r.topUp) : <span className="text-slate-300">—</span>}
                </td>
              )}
              <td className="px-4 py-2.5 text-center text-sm tabular-nums text-slate-600 border-b border-r border-slate-100">
                {formatCurrency(r.opening)}
              </td>
              <td className="px-4 py-2.5 text-center text-sm tabular-nums font-semibold text-slate-800 border-b border-r border-slate-100">
                {formatCurrency(r.billPlusBalance)}
              </td>
              <td className="px-4 py-2.5 text-center text-sm tabular-nums font-semibold text-emerald-600 border-b border-r border-slate-100">
                {r.paid > 0 ? formatCurrency(r.paid) : <span className="text-slate-300">—</span>}
              </td>
              {showExcess && (
                <td className={`px-4 py-2.5 text-center text-sm tabular-nums font-semibold border-b border-r border-slate-100 ${r.advance > 0 ? 'text-violet-600' : 'text-amber-600'}`}>
                  {r.excess > 0 ? formatCurrency(r.excess) : <span className="text-slate-300">—</span>}
                </td>
              )}
              <td className={`px-4 py-2.5 text-center text-sm tabular-nums font-semibold border-b border-r border-slate-100 ${remColor(r.todayBalance)}`}>
                {formatCurrency(r.todayBalance)}
              </td>
              <td className={`px-4 py-2.5 text-center text-sm tabular-nums font-bold border-b border-slate-100 ${remColor(r.closing)}`}>
                {formatCurrency(r.closing)}
              </td>
            </tr>
          ))
        )}
      </tbody>
      {decorated.length > 0 && (
        <tfoot className="sticky bottom-0 z-10">
          <tr>
            <td className="bg-slate-700 px-4 py-3 text-xs font-bold text-white uppercase tracking-wider border-r border-slate-600 sticky left-0 z-20">
              Totals · {decorated.length} salesm{decorated.length === 1 ? 'an' : 'en'}
            </td>
            <td className="bg-slate-700 px-4 py-3 text-center text-sm font-bold text-blue-300 tabular-nums border-r border-slate-600">
              {formatCurrency(totals.bill)}
            </td>
            {showTopUp && (
              <td className="bg-slate-700 px-4 py-3 text-center text-sm font-bold text-amber-300 tabular-nums border-r border-slate-600">
                {formatCurrency(totals.topUp)}
              </td>
            )}
            <td className="bg-slate-700 px-4 py-3 text-center text-sm font-bold text-white tabular-nums border-r border-slate-600">
              {formatCurrency(totals.balance)}
            </td>
            <td className="bg-slate-700 px-4 py-3 text-center text-sm font-bold text-white tabular-nums border-r border-slate-600">
              {formatCurrency(totals.billPlusBalance)}
            </td>
            <td className="bg-slate-700 px-4 py-3 text-center text-sm font-bold text-emerald-300 tabular-nums border-r border-slate-600">
              {formatCurrency(totals.paid)}
            </td>
            {showExcess && (
              <td className="bg-slate-700 px-4 py-3 text-center text-sm font-bold text-amber-300 tabular-nums border-r border-slate-600">
                {formatCurrency(totals.excess)}
              </td>
            )}
            <td className={`bg-slate-700 px-4 py-3 text-center text-sm font-bold tabular-nums border-r border-slate-600 ${
              totals.todayBalance > 0 ? 'text-red-300' : 'text-emerald-300'
            }`}>
              {formatCurrency(totals.todayBalance)}
            </td>
            <td className={`bg-slate-700 px-4 py-3 text-center text-sm font-bold tabular-nums ${
              totals.remaining > 0 ? 'text-red-300' : totals.remaining < 0 ? 'text-violet-300' : 'text-emerald-300'
            }`}>
              {formatCurrency(totals.remaining)}
            </td>
          </tr>
        </tfoot>
      )}
    </table>
  );
}
