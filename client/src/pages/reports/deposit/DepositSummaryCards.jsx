import { formatCurrency } from '../../../utils/dateUtils';

export default function DepositSummaryCards({
  data,
  daysWithDeposit,
  avgPerDay,
}) {
  return (
    <div className="mx-4 mt-4 grid grid-cols-3 gap-3 text-center">
      {[
        { label: 'Total Deposit',     value: formatCurrency(data.totalDeposit), color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
        { label: 'Days with Deposit', value: daysWithDeposit,                   color: 'text-blue-700',    bg: 'bg-blue-50 border-blue-200' },
        { label: 'Avg / Active Day',  value: formatCurrency(avgPerDay),         color: 'text-violet-700',  bg: 'bg-violet-50 border-violet-200' },
      ].map(({ label, value, color, bg }) => (
        <div key={label} className={`rounded-2xl border px-4 py-3 ${bg}`}>
          <p className="text-[11px] text-slate-500 font-medium mb-0.5">{label}</p>
          <p className={`text-lg font-bold tabular-nums ${color}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}
