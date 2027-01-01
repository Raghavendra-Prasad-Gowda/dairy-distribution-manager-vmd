import { TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';

export default function BalanceCard({
  activeBrand,
  balance,
  isOwing,
  totalAmount,
  liveDepositValue,
}) {
  return (
    activeBrand && (
      <div className="mx-4 mt-4 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)' }}>
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={14} className="text-blue-200" />
            <p className="text-xs font-bold text-blue-200 uppercase tracking-widest">Account Balance</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
            {[
              { label: 'Opening Balance', value: balance?.opening,                                   color: 'text-white' },
              { label: "Today's Amount",  value: balance && balance.stockValue + balance.depositValue,          color: 'text-blue-200' },
              { label: 'Amount Paid',     value: balance?.paid,                                      color: 'text-emerald-300' },
              { label: isOwing ? 'You Owe' : 'Settled', value: balance && Math.abs(balance.closing),           color: isOwing ? 'text-red-300' : 'text-emerald-300' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white/10 rounded-xl px-3 py-2.5">
                <p className="text-[10px] text-blue-200 font-medium mb-0.5">{label}</p>
                <p className={`text-base font-bold tabular-nums ${color}`}>{balance ? formatCurrency(value) : '—'}</p>
              </div>
            ))}
          </div>
          <div className="bg-amber-400 rounded-xl px-3 py-2.5">
            <p className="text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-2">Today's Bill</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-amber-300/60 rounded-lg px-3 py-2 text-center">
                <p className="text-[10px] font-semibold text-amber-800 mb-0.5">Stock</p>
                <p className="text-sm font-bold text-amber-900 tabular-nums">{formatCurrency(totalAmount)}</p>
              </div>
              {liveDepositValue > 0 && (
                <>
                  <span className="text-amber-700 font-bold text-sm">+</span>
                  <div className="flex-1 bg-amber-300/60 rounded-lg px-3 py-2 text-center">
                    <p className="text-[10px] font-semibold text-amber-800 mb-0.5">Deposit</p>
                    <p className="text-sm font-bold text-amber-900 tabular-nums">{formatCurrency(liveDepositValue)}</p>
                  </div>
                  <span className="text-amber-700 font-bold text-sm">=</span>
                  <p className="text-base font-bold text-amber-900 tabular-nums flex-shrink-0">{formatCurrency(totalAmount + liveDepositValue)}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  );
}
