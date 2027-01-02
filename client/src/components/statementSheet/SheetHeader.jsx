import { formatCurrency } from '../../utils/dateUtils';
import { fmtQty } from './format';

const BUSINESS = 'Vikas Milk Dairy';

function closingColour(closing) {
  if (closing > 0) return '#dc2626';
  return closing < 0 ? '#7c3aed' : '#059669';
}

function Totals({ dispatch, summary, totals, labels }) {
  if (dispatch) {
    return (
      <>
        <div>Total Quantity: <strong>{fmtQty(summary?.totalQty)}</strong></div>
        <div>Total Amount: <strong>{formatCurrency(summary?.totalValue)}</strong></div>
      </>
    );
  }
  return (
    <>
      <div>{labels.givenTotal}: <strong>{formatCurrency(totals.totalGiven)}</strong></div>
      <div>{labels.collectedTotal}: <strong>{formatCurrency(totals.totalCollected)}</strong></div>
      <div>
        {labels.closing}:{' '}
        <strong style={{ color: closingColour(totals.closing) }}>{formatCurrency(totals.closing)}</strong>
      </div>
    </>
  );
}

export default function SheetHeader({ dispatch, summary, totals, labels, who, dateLabel }) {
  return (
    <>
      <div>
        <div className="title">{dispatch ? labels.dispatchTitle : labels.title}</div>
        <div className="sub">{BUSINESS}{who ? ` — ${who}` : ''}</div>
        <div className="sub">{dateLabel}</div>
      </div>
      <div className="meta">
        <Totals dispatch={dispatch} summary={summary} totals={totals} labels={labels} />
      </div>
    </>
  );
}
