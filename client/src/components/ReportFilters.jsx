import { Printer } from 'lucide-react';
import { formatCurrency } from '../utils/dateUtils';

// The controls above a report: one box per filter, label inside, all the same height.
const BOX = 'flex flex-col justify-center min-h-[3.5rem] px-3 py-1.5 cursor-pointer';
const LABEL = 'text-[10px] font-bold text-slate-400 uppercase tracking-widest';
const CONTROL = 'w-full bg-transparent border-0 p-0 text-sm font-bold text-slate-800 text-center focus:outline-none';
const FRAME = 'bg-white border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-emerald-500';

/** Print sits at the right end of the filter row on every report, as tall as the filter boxes. */
export function PrintButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-auto self-stretch min-h-[3.5rem] min-w-[6.5rem] flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 text-sm font-bold text-white transition"
    >
      <Printer size={16} /> Print
    </button>
  );
}

export function DateRange({ from, to, onFrom, onTo, fromMax, toMin, toMax }) {
  return (
    <div className={`${FRAME} grid grid-cols-2 divide-x divide-slate-200 flex-1 min-w-[16rem]`}>
      <label className={`${BOX} items-center`}>
        <span className={LABEL}>From</span>
        <input type="date" value={from} max={fromMax} onChange={e => onFrom(e.target.value)} className={CONTROL} />
      </label>
      <label className={`${BOX} items-center`}>
        <span className={LABEL}>To</span>
        <input type="date" value={to} min={toMin} max={toMax} onChange={e => onTo(e.target.value)} className={CONTROL} />
      </label>
    </div>
  );
}

export function SelectFilter({ label, value, onChange, children }) {
  return (
    <label className={`${FRAME} ${BOX} min-w-[8rem]`}>
      <span className={LABEL}>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)} className={CONTROL}>
        {children}
      </select>
    </label>
  );
}

const TONES = {
  owing:   { band: 'bg-red-50',     text: 'text-red-700',     pill: 'bg-red-100 text-red-700' },
  credit:  { band: 'bg-violet-50',  text: 'text-violet-700',  pill: 'bg-violet-100 text-violet-700' },
  settled: { band: 'bg-emerald-50', text: 'text-emerald-700', pill: 'bg-emerald-100 text-emerald-700' },
};

/** Full-width band under the filters: what is still owed at the end of the period. */
export function BalanceBanner({ label, amount, owingText }) {
  const state = amount > 0 ? 'owing' : amount < 0 ? 'credit' : 'settled';
  const tone = TONES[state];
  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 ${tone.band}`}>
      <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${tone.pill}`}>
        {state === 'owing' ? owingText : state === 'credit' ? 'Credit' : 'Settled'}
      </span>
      <p className={`flex flex-col items-end ${tone.text}`}>
        <span className={LABEL}>{label}: </span>
        <span className="text-2xl font-extrabold tabular-nums leading-tight">{formatCurrency(amount)}</span>
      </p>
    </div>
  );
}
