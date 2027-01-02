import { formatQty } from '../../../utils/format';

export default function BalanceRows({
  spRows,
  visibleProducts,
}) {
  return (
    <tbody>
      {spRows.map((row, idx) => (
        <tr key={row.salespersonId} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
          <td
            className={`sticky left-0 z-[1] px-3 py-2 text-sm font-semibold text-slate-800 border-b border-r border-slate-100 whitespace-nowrap ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}
            style={{ minWidth: 160 }}
          >
            {row.salespersonName}
          </td>
          {visibleProducts.map(p => {
            const qty = row.items[p.productId]?.qty ?? 0;
            return (
              <td
                key={p.productId}
                className="px-2 py-2 text-center text-sm tabular-nums font-bold border-b border-r border-slate-100"
                style={{ minWidth: 60 }}
              >
                {qty > 0
                  ? <span className="text-slate-800">{qty}</span>
                  : <span className="text-slate-200">—</span>}
              </td>
            );
          })}
          <td
            className="px-2 py-2 text-center text-sm tabular-nums font-bold text-emerald-700 border-b border-slate-100 bg-emerald-50/40"
            style={{ minWidth: 60 }}
          >
            {row.brandQty}
          </td>
          <td
            className="px-2 py-2 text-center text-sm tabular-nums font-bold text-violet-700 border-b border-slate-100 bg-violet-50/40"
            style={{ minWidth: 60 }}
          >
            {row.crates > 0 ? formatQty(row.crates) : <span className="text-violet-200">—</span>}
          </td>
        </tr>
      ))}
    </tbody>
  );
}
