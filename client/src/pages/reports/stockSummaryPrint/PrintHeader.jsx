import { formatCurrency } from '../../../utils/dateUtils';

const BUSINESS = 'Vikas Milk Dairy';

export default function PrintHeader({ data, dateLabel, routeNumber }) {
  const received = data?.grandTotalReceived ?? 0;
  const dispatched = data?.grandTotalDispatched ?? 0;
  return (
    <>
      <div>
        <div className="title">Stock Summary Report</div>
        <div className="sub">{BUSINESS}</div>
        <div className="sub">{dateLabel}</div>
        {routeNumber && (
          <div className="sub" style={{ fontWeight: 600, color: '#059669' }}>
            Route: {routeNumber}
          </div>
        )}
      </div>
      <div className="meta">
        <div>Total Received: <strong>{formatCurrency(received)}</strong></div>
        <div>Total Dispatched: <strong>{formatCurrency(dispatched)}</strong></div>
        <div>Net: <strong>{formatCurrency(received - dispatched)}</strong></div>
      </div>
    </>
  );
}
