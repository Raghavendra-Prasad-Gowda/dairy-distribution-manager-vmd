import { Wallet } from 'lucide-react';
import { formatCurrency } from '../../utils/dateUtils';

export function TopUpsBlock({ topUps }) {
  if (!(topUps?.length > 0)) return null;
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
        <Wallet size={12} className="text-amber-600" /> Old Balance Added
      </p>
      <div className="flex gap-2 flex-wrap">
        {topUps.map((t, i) => (
          <span key={i} className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
            {formatCurrency(t.amount)} by {t.createdBy || 'admin'}
            {t.notes ? ` — ${t.notes}` : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PaymentsBlock({ title, payments }) {
  if (!(payments?.length > 0)) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-slate-600 mb-1.5">{title}</p>
      <div className="flex gap-2 flex-wrap">
        {payments.map((p, i) => (
          <span key={i} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
            {formatCurrency(p.amount)} via {p.mode || 'Cash'}
          </span>
        ))}
      </div>
    </div>
  );
}
