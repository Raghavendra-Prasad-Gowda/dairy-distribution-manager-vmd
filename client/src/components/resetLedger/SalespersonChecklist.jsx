import { Check } from 'lucide-react';

export default function SalespersonChecklist({
  filtered,
  picked,
  toggle,
}) {
  return (
    filtered.length === 0 ? (
      <p className="px-4 py-8 text-center text-sm text-slate-400">No salespeople match</p>
    ) : filtered.map(sp => {
      const on = picked.includes(sp.id);
      return (
        <button
          key={sp.id}
          type="button"
          onClick={() => toggle(sp.id)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition ${on ? 'bg-red-50' : 'hover:bg-slate-50'}`}
        >
          <span className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border ${
            on ? 'bg-red-600 border-red-600' : 'border-slate-300 bg-white'
          }`}>
            {on && <Check size={11} className="text-white" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-slate-800 truncate">{sp.name}</span>
            {sp.route && <span className="block text-[11px] text-slate-400 truncate">{sp.route}</span>}
          </span>
        </button>
      );
    })
  );
}
