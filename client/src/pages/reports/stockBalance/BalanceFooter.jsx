import { formatCrates } from './format';

export default function BalanceFooter({
  visibleColTotals,
  grandTotals,
  remBg,
  remColor,
  crateData,
}) {
  return (
    <tfoot className="sticky bottom-0 z-10">
      {/* DISPATCHED */}
      <tr>
        <td className="sticky left-0 z-20 bg-slate-600 px-3 py-2.5 text-xs font-bold text-white border-t-2 border-slate-500 border-r border-slate-500 uppercase tracking-wider whitespace-nowrap">
          Dispatched
        </td>
        {visibleColTotals.map(c => (
          <td key={c.productId} className="bg-slate-600 px-2 py-2.5 text-center text-sm tabular-nums font-bold text-white border-t-2 border-r border-slate-500">
            {c.dispatched > 0 ? c.dispatched : <span className="text-slate-400">—</span>}
          </td>
        ))}
        <td className="bg-slate-600 px-2 py-2.5 text-center text-sm font-bold text-white border-t-2 border-r border-slate-500">
          {grandTotals.dispatched > 0 ? grandTotals.dispatched : '—'}
        </td>
        <td className="bg-slate-600 px-2 py-2.5 text-center text-sm font-bold text-white border-t-2">
          {grandTotals.cratesDispatched > 0 ? formatCrates(grandTotals.cratesDispatched) : '—'}
        </td>
      </tr>

      {/* SHORTAGE */}
      <tr>
        <td className="sticky left-0 z-20 bg-emerald-800 px-3 py-2.5 text-xs font-bold text-emerald-200 border-r border-emerald-700 uppercase tracking-wider whitespace-nowrap">
          Shortage
        </td>
        {visibleColTotals.map(c => (
          <td key={c.productId} className={`px-2 py-2.5 text-center text-sm tabular-nums font-bold border-r border-emerald-700 ${remBg(c.remaining)} ${remColor(c.remaining)}`}>
            {c.remaining !== 0 ? c.remaining : <span className="text-slate-500">0</span>}
          </td>
        ))}
        <td className={`px-2 py-2.5 text-center text-sm font-bold border-r border-emerald-700 ${remBg(grandTotals.remaining)} ${remColor(grandTotals.remaining)}`}>
          {grandTotals.remaining !== 0 ? grandTotals.remaining : '0'}
        </td>
        <td className={`px-2 py-2.5 text-center text-sm font-bold ${remBg(grandTotals.crateShortage)} ${remColor(grandTotals.crateShortage)}`}>
          {grandTotals.crateShortage !== 0 ? formatCrates(grandTotals.crateShortage) : '0'}
        </td>
      </tr>

      {/* SUPPLY */}
      <tr>
        <td className="sticky left-0 z-20 bg-blue-700 px-3 py-2.5 text-xs font-bold text-blue-100 border-r border-blue-600 uppercase tracking-wider whitespace-nowrap">
          Supply
        </td>
        {visibleColTotals.map(c => (
          <td key={c.productId} className="bg-blue-700 px-2 py-2.5 text-center text-sm tabular-nums font-bold text-white border-r border-blue-600">
            {c.received > 0 ? c.received : <span className="text-blue-400">—</span>}
          </td>
        ))}
        <td className="bg-blue-700 px-2 py-2.5 text-center text-sm font-bold text-white border-r border-blue-600">
          {grandTotals.received > 0 ? grandTotals.received : '—'}
        </td>
        <td className="bg-blue-700 px-2 py-2.5 text-center text-sm font-bold text-white">
          {grandTotals.cratesReceived > 0 ? formatCrates(grandTotals.cratesReceived) : '—'}
        </td>
      </tr>

      {/* CRATES RECEIVED */}
      <tr>
        <td className="sticky left-0 z-20 bg-violet-700 px-3 py-2.5 text-xs font-bold text-violet-100 border-r border-violet-600 uppercase tracking-wider whitespace-nowrap">
          Crates Received
        </td>
        {crateData.map(c => (
          <td key={c.productId} className="bg-violet-700 px-2 py-2.5 text-center text-sm tabular-nums font-bold text-white border-r border-violet-600">
            {c.cratesReceived > 0 ? formatCrates(c.cratesReceived) : <span className="text-violet-400">—</span>}
          </td>
        ))}
        <td className="bg-violet-700 px-2 py-2.5 text-center text-sm font-bold text-white border-r border-violet-600">
          {grandTotals.cratesReceived > 0 ? formatCrates(grandTotals.cratesReceived) : '—'}
        </td>
        <td className="bg-violet-700 px-2 py-2.5 text-center text-sm font-bold text-white">
          {grandTotals.cratesReceived > 0 ? formatCrates(grandTotals.cratesReceived) : '—'}
        </td>
      </tr>

      {/* CRATES DISPATCHED */}
      <tr>
        <td className="sticky left-0 z-20 bg-violet-600 px-3 py-2.5 text-xs font-bold text-violet-100 border-r border-violet-500 uppercase tracking-wider whitespace-nowrap">
          Crates Dispatched
        </td>
        {crateData.map(c => (
          <td key={c.productId} className="bg-violet-600 px-2 py-2.5 text-center text-sm tabular-nums font-bold text-white border-r border-violet-500">
            {c.cratesDispatched > 0 ? formatCrates(c.cratesDispatched) : <span className="text-violet-300">—</span>}
          </td>
        ))}
        <td className="bg-violet-600 px-2 py-2.5 text-center text-sm font-bold text-white border-r border-violet-500">
          {grandTotals.cratesDispatched > 0 ? formatCrates(grandTotals.cratesDispatched) : '—'}
        </td>
        <td className="bg-violet-600 px-2 py-2.5 text-center text-sm font-bold text-white">
          {grandTotals.cratesDispatched > 0 ? formatCrates(grandTotals.cratesDispatched) : '—'}
        </td>
      </tr>
    </tfoot>
  );
}
