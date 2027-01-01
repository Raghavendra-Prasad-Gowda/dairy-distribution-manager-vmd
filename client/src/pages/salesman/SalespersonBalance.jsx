import React from 'react';
import { TrendingUp, AlertCircle, Calendar } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import { useAuth } from '../../context/AuthContext';
import useBalanceHistory from './balance/useBalanceHistory';
import BalanceCard from './balance/BalanceCard';
import HistoryCards from './balance/HistoryCards';
import HistoryTable from './balance/HistoryTable';
import HistoryPager from './balance/HistoryPager';

export default function SalespersonBalance() {
  const { user } = useAuth();

  const salespersonId = user?.salespersonId;

  const {
    pagination,
    setPagination,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    loading,
    error,
    balance,
    history,
  } = useBalanceHistory({ salespersonId });

  if (!salespersonId) {
    return <div className="p-4 text-center text-slate-500">Unable to load balance</div>;
  }

  const isOwing  = balance?.closingBalance > 0;
  const isCredit = balance?.closingBalance < 0;

  // History totals
  const histTotalBill    = history.reduce((s, e) => s + e.stockGiven, 0);
  const histTotalPaid    = history.reduce((s, e) => s + e.amountPaid, 0);
  // The API returns history newest-first (balanceDate desc) so pagination
  // keeps "page 1 = most recent" — the most recent day's balance is the
  // FIRST entry, not the last.
  const histLastBalance  = history[0]?.closingBalance ?? 0;
  const histBalOwing     = histLastBalance > 0;
  const histBalCredit    = histLastBalance < 0;
  // The table itself, though, should read chronologically top-to-bottom
  // like a statement — oldest first — so only the render order is flipped;
  // history/histTotalBill/histTotalPaid/histLastBalance above stay in the
  // API's newest-first order.
  const displayHistory = [...history].reverse();

  return (
    <div className="flex flex-col h-full bg-slate-100">

      {/* ── Header ────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center gap-2.5 px-4 py-3.5 bg-emerald-800">
        <TrendingUp size={17} className="text-emerald-300 flex-shrink-0" />
        <div className="min-w-0">
          <h1 className="text-sm font-bold text-white leading-tight truncate">
            My Balance
          </h1>
          <p className="text-emerald-300 text-xs">Payment &amp; outstanding tracking</p>
        </div>
      </div>

      {/* ── Content ────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-3 md:p-4 space-y-3">

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm">
              <AlertCircle size={15} className="flex-shrink-0" /> {error}
            </div>
          )}

          {loading ? (
            <BrandedLoader />
          ) : (
            <>
              {/* ── Main Balance Card ──────────────────────────────── */}
              <BalanceCard isOwing={isOwing} isCredit={isCredit} balance={balance} />

              {/* ── Date Range Filter ──────────────────────────────── */}
              <div className="bg-white rounded-2xl shadow-sm p-4 border-2 border-slate-300">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar size={14} className="text-slate-600" />
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-600">History Range</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-1.5">From</label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => { setFromDate(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
                      className="w-full min-w-0 px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 appearance-none"
                      style={{ WebkitAppearance: 'none' }}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-1.5">To</label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => { setToDate(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
                      className="w-full min-w-0 px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 appearance-none"
                      style={{ WebkitAppearance: 'none' }}
                    />
                  </div>
                </div>
                {pagination.total > 0 && (
                  <p className="text-[11px] text-slate-400 mt-2">
                    {history.length} of {pagination.total} records
                  </p>
                )}
              </div>

              {/* ── Payment History ────────────────────────────────── */}
              <div className="bg-white rounded-2xl shadow-sm border-2 border-slate-300 overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b-2 border-slate-200 flex items-center gap-2">
                  <Calendar size={14} className="text-slate-600" />
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-600">Payment History</span>
                </div>

                {history && history.length > 0 ? (
                  <>
                    {/* ── MOBILE: card list ── */}
                    <HistoryCards
                      displayHistory={displayHistory}
                      histTotalBill={histTotalBill}
                      histTotalPaid={histTotalPaid}
                      histBalOwing={histBalOwing}
                      histBalCredit={histBalCredit}
                      histLastBalance={histLastBalance}
                    />

                    {/* ── DESKTOP: table ── */}
                    <HistoryTable
                      displayHistory={displayHistory}
                      histTotalBill={histTotalBill}
                      histTotalPaid={histTotalPaid}
                      histBalOwing={histBalOwing}
                      histBalCredit={histBalCredit}
                      histLastBalance={histLastBalance}
                    />

                    {/* Pagination */}
                    {<HistoryPager pagination={pagination} setPagination={setPagination} />}
                  </>
                ) : (
                  <div className="px-4 py-8 text-center text-slate-400 text-sm">
                    No payment history for this date range
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
