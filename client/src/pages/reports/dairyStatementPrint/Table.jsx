import { formatCurrency, formatDateShortNoYear } from '../../../utils/dateUtils';

function Row({ row, bill, routeOnly, showTopUp }) {
  const owing = row.closingBalance > 0;
  return (
    <tr className={owing ? 'balance-owing' : 'balance-clear'}>
      <td>{formatDateShortNoYear(row.date)}</td>
      <td className="right">{formatCurrency(row.openingBalance)}</td>
      <td className="right">{formatCurrency(bill)}</td>
      {showTopUp && <td className="right">{formatCurrency(Number(row.topUpAmount ?? 0))}</td>}
      {!routeOnly && <td className="right">{formatCurrency(row.amountPaid)}</td>}
      {!routeOnly && (
        <td className="right" style={{ fontWeight: 700, color: owing ? '#dc2626' : '#059669' }}>
          {formatCurrency(row.closingBalance)}
        </td>
      )}
    </tr>
  );
}

function TotalRow({ routeOnly, totals }) {
  const { totalBill, totalPaid, closing, totalTopUp, showTopUp } = totals;
  return (
    <tr className="total-row">
      <td>TOTAL</td>
      <td />
      <td className="right">{formatCurrency(totalBill)}</td>
      {showTopUp && <td className="right">{formatCurrency(totalTopUp)}</td>}
      {!routeOnly && <td className="right">{formatCurrency(totalPaid)}</td>}
      {!routeOnly && (
        <td className="right" style={{ color: closing > 0 ? '#fca5a5' : '#86efac' }}>
          {formatCurrency(closing)}
        </td>
      )}
    </tr>
  );
}

export default function Table({ routeOnly, totals }) {
  const { shownRows, billOf, showTopUp } = totals;
  return (
    <table>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', width: '16%' }}>Date</th>
          <th className="right">Opening (₹)</th>
          <th className="right">Bill (₹)</th>
          {showTopUp && <th className="right">Old Bal (₹)</th>}
          {!routeOnly && <th className="right">Paid (₹)</th>}
          {!routeOnly && <th className="right">Closing (₹)</th>}
        </tr>
      </thead>
      <tbody>
        {shownRows.map((row, i) => (
          <Row key={i} row={row} bill={billOf(row)} routeOnly={routeOnly} showTopUp={showTopUp} />
        ))}
      </tbody>
      <tfoot>
        <TotalRow routeOnly={routeOnly} totals={totals} />
      </tfoot>
    </table>
  );
}
