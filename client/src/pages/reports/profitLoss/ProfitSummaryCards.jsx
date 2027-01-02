import { formatCurrency } from '../../../utils/dateUtils';

const NEUTRAL = { text: 'text-slate-700', bg: 'bg-white border-slate-200' };

export default function ProfitSummaryCards({ totals, tone }) {
  // Not "Dairy Paid"/"Dairy Earned": cost here is the dairy's cost price for the units DISPATCHED, while the
  // money actually paid to the dairy is the receipt value on the Dairy Statement (a different price source and
  // a different quantity). Labelling these as paid/earned invited a reconciliation that can't hold.
  const cards = [
    { label: 'Cost of Goods Dispatched',     value: formatCurrency(totals.cost),    tone: NEUTRAL },
    { label: 'Revenue (Billed to Salesmen)', value: formatCurrency(totals.revenue), tone: NEUTRAL },
    { label: 'Profit/Loss', value: formatCurrency(totals.profit), tone },
    { label: 'Margin', value: `${totals.marginPct}%`, tone },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-4 md:px-6 py-3 bg-slate-50 border-b border-slate-200 flex-shrink-0">
      {cards.map(card => (
        <div key={card.label} className={`rounded-xl border px-4 py-2.5 ${card.tone.bg}`}>
          <p className="text-[11px] text-slate-500 font-medium mb-0.5">{card.label}</p>
          <p className={`text-lg font-bold tabular-nums ${card.tone.text}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
