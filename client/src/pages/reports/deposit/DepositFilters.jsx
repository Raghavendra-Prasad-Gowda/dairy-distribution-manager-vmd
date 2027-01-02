import { Landmark } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { DateRange, PrintButton } from '../../../components/ReportFilters';

export default function DepositFilters({ from, to, setFrom, setTo, data, activeBrandId, canTopUp, onTopUp }) {
  const printable = Boolean(data?.rows.some(r => r.dailyDeposit > 0));
  return (
    <div className="mx-4 mt-4 bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center gap-3">
      <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} />
      {data?.depositEnabled && (
        <span className="text-xs text-slate-400">
          Current rate: <span className="font-semibold text-slate-600">₹{data.depositPerLitre}/L</span>
        </span>
      )}
      <div className="ml-auto self-stretch flex items-stretch gap-2">
        {canTopUp && (
          <Button variant="soft-teal" size="sm" icon={Landmark} className="min-h-[3.5rem]" onClick={onTopUp}>
            Deposit Top-up
          </Button>
        )}
        {printable && (
          <PrintButton onClick={() => window.open(`/print/deposit?brandId=${activeBrandId}&from=${from}&to=${to}`, '_blank')} />
        )}
      </div>
    </div>
  );
}
