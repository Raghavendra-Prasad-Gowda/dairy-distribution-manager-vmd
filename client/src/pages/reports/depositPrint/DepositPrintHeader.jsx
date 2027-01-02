import { formatCurrency } from '../../../utils/dateUtils';
import { BUSINESS } from './business';

export default function DepositPrintHeader({ data, dateLabel, daysWithDeposit }) {
  return (
    <>
      <div>
        <div className="title">Deposit Report</div>
        <div className="sub">{BUSINESS}{data?.brandName ? ` — ${data.brandName}` : ''}</div>
        <div className="sub">{dateLabel}</div>
      </div>
      <div className="meta">
        <div>Current rate: <strong>₹{data?.depositPerLitre ?? '—'}/L</strong></div>
        <div>Days with Deposit: <strong>{daysWithDeposit}</strong></div>
        <div>Total Deposit: <strong>{formatCurrency(data?.totalDeposit ?? 0)}</strong></div>
      </div>
    </>
  );
}
