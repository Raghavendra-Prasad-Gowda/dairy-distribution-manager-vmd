import { FileText, Package, Receipt } from 'lucide-react';

export default function ViewSwitcher({
  setView,
  view,
}) {
  return (
    <div className="flex flex-wrap bg-white border border-slate-200 rounded-xl shadow-sm p-1 gap-1 max-w-xl">
      <button
        onClick={() => setView('balance')}
        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-lg transition ${
          view === 'balance' ? 'bg-emerald-700 text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
      >
        <FileText size={13} /> Account Statement
      </button>
      <button
        onClick={() => setView('dispatch')}
        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-lg transition ${
          view === 'dispatch' ? 'bg-emerald-700 text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
      >
        <Package size={13} /> Dispatch Stock Summary
      </button>
      <button
        onClick={() => setView('bills')}
        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-lg transition ${
          view === 'bills' ? 'bg-emerald-700 text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
      >
        <Receipt size={13} /> Bills
      </button>
    </div>
  );
}
