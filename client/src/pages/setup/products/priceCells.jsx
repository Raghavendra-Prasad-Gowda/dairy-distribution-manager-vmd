import { fmtPriceDate } from './form';
import { formatDateShort } from '../../../utils/dateUtils';
import { formatRate } from '../../../utils/format';


const STAMP_TONES = {
  amber:  { box: 'bg-amber-50 border border-amber-200',   date: 'text-amber-700',  time: 'text-amber-500' },
  violet: { box: 'bg-violet-50 border border-violet-200', date: 'text-violet-700', time: 'text-violet-400' },
};

function Stamp({ setAt, tone }) {
  const stamp = fmtPriceDate(setAt);
  if (!stamp) return null;
  const colours = STAMP_TONES[tone];
  return (
    <div className={`inline-flex flex-col items-center px-2.5 py-1.5 rounded-lg ${colours.box}`}>
      <span className={`${colours.date} text-[10px] font-bold leading-tight whitespace-nowrap`}>{stamp.date}</span>
      <span className={`${colours.time} text-[9px] leading-tight whitespace-nowrap`}>{stamp.time}</span>
    </div>
  );
}

/** A current price with when it was set. */
export function PriceCell({ price, setAt, tone }) {
  return (
    <td className="px-6 py-4 text-right tabular-nums">
      <div className="flex flex-col items-center gap-1">
        <span className="text-sm font-semibold text-slate-800">{formatRate(price)}</span>
        <Stamp setAt={setAt} tone={tone} />
      </div>
    </td>
  );
}

export function UpcomingPriceCell({ price }) {
  return (
    <td className="px-4 py-4 text-right tabular-nums">
      {price != null
        ? <span className="text-sm font-semibold text-amber-700">{formatRate(price)}</span>
        : <span className="text-slate-300">—</span>}
    </td>
  );
}

export function DateCell({ date, padding = 'px-4' }) {
  return (
    <td className={`${padding} py-4 text-xs text-center tabular-nums`}>
      {date
        ? <span className="text-amber-700 font-semibold">{formatDateShort(date)}</span>
        : <span className="text-slate-300">—</span>}
    </td>
  );
}
