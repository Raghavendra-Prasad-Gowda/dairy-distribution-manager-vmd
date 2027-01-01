import { getIndiaDate } from '../../../utils/dateUtils';

export default function DateFilters({
  from,
  setFrom,
  to,
  setTo,
}) {
  return (
    <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-sm p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          ['from', 'From', from, setFrom],
          ['to',   'To',   to,   setTo  ],
        ].map(([id, label, val, setter]) => (
          <div key={id}>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              {label}
            </label>
            <input
              type="date"
              value={val}
              onChange={(e) => setter(e.target.value)}
              max={getIndiaDate()}
              className="w-full min-w-0 px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white appearance-none"
              style={{ WebkitAppearance: 'none' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
