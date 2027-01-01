import { FileText, Package } from 'lucide-react';

export default function ViewSwitcher({
  setView,
  view,
}) {
  return (
    <div className="flex bg-white border-2 border-slate-300 rounded-2xl shadow-sm p-1 gap-1">
      <button
        onClick={() => setView('balance')}
        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-xl transition ${
          view === 'balance' ? 'bg-emerald-700 text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
      >
        <FileText size={13} /> Account Statement
      </button>
      <button
        onClick={() => setView('dispatch')}
        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-xl transition ${
          view === 'dispatch' ? 'bg-emerald-700 text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
      >
        <Package size={13} /> Dispatch Stock Summary
      </button>
    </div>
  );
}
