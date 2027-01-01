import { formatCurrency, parseLocalDate } from '../../../utils/dateUtils';

export default function DepositPrintTable({
  data,
  from,
  daysWithDeposit,
}) {
  return (
    <table>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', width: '18%' }}>Date</th>
          <th style={{ textAlign: 'left', width: '28%' }}>Product</th>
          <th className="right">Qty</th>
          <th className="right">L / Kg</th>
          <th className="right">Deposit (₹)</th>
          <th className="right">Running Total (₹)</th>
        </tr>
      </thead>
      <tbody>
        {data.openingDeposit > 0 && (
          <tr>
            <td colSpan={5} style={{ fontStyle: 'italic', color: '#6b7280' }}>
              Opening deposit carried forward (before {from})
            </td>
            <td className="right">{formatCurrency(data.openingDeposit)}</td>
          </tr>
        )}
        {data.rows.map(row => {
          const dateStr    = parseLocalDate(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', weekday: 'short' });
          const hasDeposit = row.dailyDeposit > 0;

          if (!hasDeposit) {
            return (
              <tr key={row.date}>
                <td>{dateStr}</td>
                <td colSpan={4} style={{ color: '#9ca3af', fontStyle: 'italic' }}>No deposit recorded</td>
                <td className="right">{formatCurrency(row.runningTotal)}</td>
              </tr>
            );
          }

          // Group items by category
          const catGroups = [];
          const catSeen   = new Map();
          for (const it of row.items) {
            if (!catSeen.has(it.category)) {
              catSeen.set(it.category, []);
              catGroups.push({ category: it.category, items: catSeen.get(it.category) });
            }
            catSeen.get(it.category).push(it);
          }
          const multiCat = catGroups.length > 1;

          return [
            // Date summary row
            <tr key={`${row.date}-hdr`} className="date-row">
              <td colSpan={4}>{dateStr}&nbsp;<span style={{ fontWeight: 400, fontSize: 9, opacity: 0.8 }}>({row.items.length} product{row.items.length !== 1 ? 's' : ''})</span></td>
              <td className="right">{formatCurrency(row.dailyDeposit)}</td>
              <td className="right">{formatCurrency(row.runningTotal)}</td>
            </tr>,

            ...catGroups.flatMap(({ category, items: catItems }) => [
              multiCat && (
                <tr key={`${row.date}-cat-${category}`} className="cat-row">
                  <td colSpan={6}>{category}</td>
                </tr>
              ),
              ...catItems.map((it, idx) => {
                if (it.isTopUp) {
                  return (
                    <tr key={`${row.date}-${category}-${idx}`}>
                      <td />
                      <td colSpan={2}>
                        {it.productName}
                        {(it.notes || it.createdBy) && (
                          <span style={{ fontSize: 9, color: '#9ca3af' }}>
                            {' '}({[it.notes, it.createdBy && `by ${it.createdBy}`].filter(Boolean).join(' · ')})
                          </span>
                        )}
                      </td>
                      <td className="right">—</td>
                      <td className="right">{formatCurrency(it.depositAmount)}</td>
                      <td />
                    </tr>
                  );
                }
                const unit    = it.unitType === 'gram' ? 'kg' : 'L';
                const sizeStr = it.unitType === 'gram' ? `${it.unitSize}g` : `${it.unitSize}ml`;
                return (
                  <tr key={`${row.date}-${category}-${idx}`}>
                    <td />
                    <td>{it.productName} <span style={{ fontSize: 9, color: '#9ca3af' }}>{sizeStr}</span></td>
                    <td className="right">{it.quantity}</td>
                    <td className="right">{it.volumeOrWeight.toFixed(2)} {unit}</td>
                    <td className="right">{formatCurrency(it.depositAmount)}</td>
                    <td />
                  </tr>
                );
              }),
            ].filter(Boolean)),
          ];
        })}
      </tbody>
      <tfoot>
        <tr className="total-row">
          <td colSpan={4}>GRAND TOTAL — {daysWithDeposit} days with deposit</td>
          <td className="right">{formatCurrency(data.totalDeposit)}</td>
          <td className="right">{formatCurrency(data.totalDeposit)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
