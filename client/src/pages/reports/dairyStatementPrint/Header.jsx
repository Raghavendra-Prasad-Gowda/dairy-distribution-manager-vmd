import { formatCurrency } from '../../../utils/dateUtils';

const BUSINESS = 'Vikas Milk Dairy';

export default function Header({ brand, dateLabel, routeNumber, routeOnly, totals }) {
  const { totalBill, totalPaid, closing } = totals;
  return (
    <>
      <div>
        <div className="title">Dairy Statement</div>
        <div className="sub">{BUSINESS}{brand ? ` — ${brand}` : ''}</div>
        <div className="sub">{dateLabel}</div>
        {routeNumber && (
          <div className="sub" style={{ fontWeight: 600, color: '#059669' }}>Route: {routeNumber}</div>
        )}
      </div>
      <div className="meta">
        <div>Total Bill: <strong>{formatCurrency(totalBill)}</strong></div>
        {!routeOnly && (
          <>
            <div>Total Paid: <strong>{formatCurrency(totalPaid)}</strong></div>
            <div>Closing Balance: <strong style={{ color: closing > 0 ? '#dc2626' : '#059669' }}>{formatCurrency(closing)}</strong></div>
          </>
        )}
      </div>
    </>
  );
}
