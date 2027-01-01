import { formatDateShortNoYear, formatCurrency } from '../../utils/dateUtils';

export default function BalanceTable({
  labels,
  showTopUp,
  rows,
  totalGiven,
  totalTopUp,
  totalCollected,
  closing,
}) {
  return (
    <table>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', width: '16%' }}>Date</th>
          <th className="right">Opening (₹)</th>
          <th className="right">{labels.given} (₹)</th>
          {showTopUp && <th className="right">Old Bal (₹)</th>}
          <th className="right">{labels.collected} (₹)</th>
          <th className="right">{labels.due} (₹)</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => {
          const owing  = row.closingBalance > 0;
          const credit = row.closingBalance < 0;
          return (
            <tr key={i} className={owing ? 'balance-owing' : credit ? 'balance-credit' : 'balance-clear'}>
              <td>{formatDateShortNoYear(row.date)}</td>
              <td className="right">{formatCurrency(row.openingBalance)}</td>
              <td className="right">{formatCurrency(row.stockGiven)}</td>
              {showTopUp && <td className="right">{formatCurrency(Number(row.topUpAmount ?? 0))}</td>}
              <td className="right">{formatCurrency(row.amountPaid)}</td>
              <td className="right" style={{ fontWeight: 700, color: owing ? '#dc2626' : credit ? '#7c3aed' : '#059669' }}>
                {formatCurrency(row.closingBalance)}
              </td>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr className="total-row">
          <td>TOTAL</td>
          <td />
          <td className="right">{formatCurrency(totalGiven)}</td>
          {showTopUp && <td className="right">{formatCurrency(totalTopUp)}</td>}
          <td className="right">{formatCurrency(totalCollected)}</td>
          <td className="right" style={{ color: closing > 0 ? '#fca5a5' : closing < 0 ? '#c4b5fd' : '#86efac' }}>
            {formatCurrency(closing)}
          </td>
        </tr>
      </tfoot>
    </table>
  );
}
