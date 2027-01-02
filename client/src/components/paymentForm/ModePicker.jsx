import { PAYMENT_MODES } from '../../utils/constants';

export default function ModePicker({ selected, onSelect }) {
  return (
    <div>
      <label className="ddm-section-label block mb-1.5">Mode</label>
      <div className="flex flex-wrap gap-1.5">
        {PAYMENT_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onSelect(mode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              selected === mode
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-600'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  );
}
