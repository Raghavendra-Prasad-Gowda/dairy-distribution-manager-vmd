import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, CreditCard, AlertCircle, ArrowRight, LayoutDashboard } from 'lucide-react';
import DateSelector from '../components/DateSelector';
import BrandedLoader from '../components/ui/BrandedLoader';
import { getIndiaDate, formatCurrency } from '../utils/dateUtils';
import { getBrandColors } from '../utils/constants';
import { useApiResource } from '../hooks/useApiResource';

/**
 * One full-width payable card per brand. Three side by side did not fit lakh-sized amounts on the screens
 * this is used on (foldable phone, iPad portrait): Opening and Bill ran into each other.
 */
function DairyPayableCard({ brandId, brandName, opening, stockValue, depositValue, paid, closing }) {
  const colors   = getBrandColors(brandName);
  const isOwing  = closing > 0;
  const isCredit = closing < 0;

  return (
    <div className="ddm-card overflow-hidden">
      {/* Brand, status and the balance on one band */}
      <div className={`px-4 py-3.5 flex items-center justify-between gap-3 ${colors.bg} border-b ${colors.border}`}>
        <div className="flex flex-col items-start gap-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors.dot}`} />
            <span className={`font-bold text-base ${colors.text}`}>{brandName}</span>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
            isOwing ? 'bg-red-100 text-red-700' : isCredit ? 'bg-violet-100 text-violet-700' : 'bg-emerald-100 text-emerald-700'
          }`}>
            {isOwing ? 'Outstanding' : isCredit ? 'Credit' : 'Cleared'}
          </span>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
            {isOwing ? 'You Owe' : isCredit ? "You're in Credit" : 'Settled'}
          </p>
          <p className={`text-2xl sm:text-3xl font-bold tabular-nums leading-none ${
            isOwing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600'
          }`}>
            {formatCurrency(Math.abs(closing))}
          </p>
        </div>
      </div>

      {/* Breakdown, with Pay Now beside it where there is room */}
      <div className="sm:flex sm:items-center">
        <div className="grid grid-cols-3 flex-1 divide-x divide-slate-200">
          {[
            { label: 'Opening', value: opening,                   cls: 'text-slate-700' },
            { label: 'Bill',    value: stockValue + depositValue, cls: 'text-blue-600' },
            { label: 'Paid',    value: paid,                      cls: 'text-emerald-600' },
          ].map(({ label, value, cls }) => (
            <div key={label} className="py-3 px-1 text-center">
              <p className="text-[11px] text-slate-400 uppercase tracking-wide font-semibold mb-1">{label}</p>
              <p className={`text-sm font-bold tabular-nums ${cls}`}>{formatCurrency(value)}</p>
            </div>
          ))}
        </div>

        {isOwing && (
          <div className="px-3 pb-3 sm:py-3 sm:border-l border-slate-200">
            <Link
              to={`/dairy/payments?brandId=${brandId}`}
              className="flex items-center justify-center gap-1.5 w-full min-h-11 px-5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-xl transition whitespace-nowrap"
            >
              Pay Now <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [date, setDate]           = useState(getIndiaDate());

  const { data: dairyBalances, loading, error } = useApiResource(
    `/dairy-balance?date=${date}`,
    { initialData: [], notifyOnError: false, select: (payload) => payload?.brands ?? [] }
  );

  const totalDairyOwing = dairyBalances.reduce((s, b) => s + Math.max(0, b.closingBalance), 0);

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <LayoutDashboard size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Dashboard</h1>
            <p className="text-emerald-300 text-xs">Vikas Milk Dairy · Distribution Manager</p>
          </div>
        </div>
        <DateSelector date={date} onChange={setDate} dark />
      </div>

    <div className="flex-1 overflow-y-auto">
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-5">

      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          <AlertCircle size={15} className="flex-shrink-0" /> {error}
        </div>
      )}

      {/* ── 1. Quick Actions — always visible, no API dependency ── */}
      <section>
        <p className="ddm-section-label mb-2.5">Quick Actions</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { to: '/dairy/stock/nandini', icon: Package,    label: 'Stock Receipt', color: 'bg-blue-600' },
            { to: '/salesman/payments',   icon: Truck,      label: 'Collections',   color: 'bg-emerald-600' },
            { to: '/dairy/payments',      icon: CreditCard, label: 'Dairy Payments',color: 'bg-emerald-600' },
          ].map(({ to, icon: Icon, label, color }) => (
            <Link
              key={to}
              to={to}
              className="ddm-card p-3 md:p-4 flex flex-col items-center gap-2.5 hover:shadow-md hover:-translate-y-0.5 transition-all group text-center"
            >
              <span className={`w-11 h-11 rounded-2xl ${color} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                <Icon className="text-white" size={19} />
              </span>
              <p className="font-semibold text-xs md:text-sm text-slate-700 group-hover:text-blue-700 transition-colors leading-tight">
                {label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 2. Dairy Payables — waits for balance data ── */}
      {loading ? (
        <BrandedLoader />
      ) : (
        <section>
          <div className="flex items-center justify-between mb-2">
            <p className="ddm-section-label">Dairy Payables</p>
            {totalDairyOwing > 0 && (
              <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                {formatCurrency(totalDairyOwing)} total
              </span>
            )}
          </div>
          <div className="space-y-3">
            {dairyBalances.map(b => (
              <DairyPayableCard
                key={b.brandId}
                brandId={b.brandId}
                brandName={b.brandName}
                opening={b.openingBalance}
                stockValue={b.stockValue}
                depositValue={b.depositValue ?? 0}
                paid={b.amountPaid}
                closing={b.closingBalance}
              />
            ))}
            {dairyBalances.length === 0 && (
              <div className="ddm-card p-6 text-center text-slate-400 text-sm">
                No dairy brands configured.
              </div>
            )}
          </div>
        </section>
      )}
    </div>
    </div>
    </div>
  );
}
