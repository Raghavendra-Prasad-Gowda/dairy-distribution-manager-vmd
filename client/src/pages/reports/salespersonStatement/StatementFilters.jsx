import { DateRange, PrintButton, BalanceBanner } from '../../../components/ReportFilters';
import { getIndiaDate } from '../../../utils/dateUtils';

export default function StatementFilters({
  from,
  to,
  setFrom,
  setTo,
  view,
  hasContent,
  selectedSp,
  rows,
  closingBalance,
}) {
  return (
    <div className="ddm-card overflow-hidden">
      <div className="p-3 flex flex-wrap gap-3 items-stretch">
        <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} fromMax={getIndiaDate()} toMax={getIndiaDate()} />
        {/* The Bills tab prints each bill from its own History table instead. */}
        {view !== 'bills' && hasContent && (
          <PrintButton onClick={() => window.open(`/print/salesperson-statement?salespersonId=${selectedSp}&from=${from}&to=${to}&type=${view}`, '_blank')} />
        )}
      </div>
      {rows.length > 0 && <BalanceBanner label="Outstanding" amount={closingBalance} owingText="To collect" />}
    </div>
  );
}
