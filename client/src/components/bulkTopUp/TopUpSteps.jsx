import { Search, X, Check } from 'lucide-react';
import { getIndiaDate } from '../../utils/dateUtils';

export default function TopUpSteps({ topUpSelection, step, search, setSearch, searchPlaceholder, nounSingular, nounPlural, picked, date, setDate, notes, setNotes, amounts, setAmounts }) {
  const { filtered, list, toggleAllFiltered, allFilteredPicked, toggle, pickedList, missingCount } = topUpSelection;
  return (
    step === 'pick' ? (
      <>
        <div className="relative mb-2">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-8 pr-7 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-slate-50"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={12} />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between px-1 mb-1.5">
          <p className="text-[11px] text-slate-400 font-medium">
            {search
              ? `${filtered.length} match${filtered.length === 1 ? '' : 'es'}`
              : `${list.length} ${list.length === 1 ? nounSingular : nounPlural}`}
          </p>
          <button
            type="button"
            onClick={toggleAllFiltered}
            disabled={filtered.length === 0}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 disabled:text-slate-300 disabled:cursor-not-allowed"
          >
            {allFilteredPicked ? 'Deselect All' : 'Select All'}
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-400">No {nounPlural} match</p>
          ) : filtered.map(e => {
            const on = picked.includes(e.id);
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => toggle(e.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition ${on ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}
              >
                <span className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border ${
                  on ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300 bg-white'
                }`}>
                  {on && <Check size={11} className="text-white" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-800 truncate">{e.name}</span>
                  {e.route && <span className="block text-[11px] text-slate-400 truncate">{e.route}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </>
    ) : (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              max={getIndiaDate()}
              onChange={e => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Note (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Opening dues as of Mar 2026"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
        </div>

        <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
          {pickedList.map(e => (
            <div key={e.id} className="flex items-center gap-3 px-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-800 truncate">{e.name}</span>
                {e.route && <span className="block text-[11px] text-slate-400 truncate">{e.route}</span>}
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={amounts[e.id] ?? ''}
                onChange={ev => setAmounts(a => ({ ...a, [e.id]: ev.target.value }))}
                placeholder="0.00"
                className="w-32 px-3 py-2 border border-slate-200 rounded-lg text-sm text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          ))}
        </div>

        {missingCount > 0 && (
          <p className="text-[11px] text-slate-400 mt-2">
            {missingCount} selected {missingCount === 1 ? nounSingular : nounPlural} without an amount will be skipped.
          </p>
        )}
      </>
    )
  );
}
