import { CreditCard } from 'lucide-react';

export default function PaymentsHeader() {
  return (
    <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
      <div className="flex items-center gap-3">
        <CreditCard size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Dairy Payments</h1>
          <p className="text-emerald-300 text-xs">Record payments to dairy suppliers</p>
        </div>
      </div>
    </div>
  );
}
