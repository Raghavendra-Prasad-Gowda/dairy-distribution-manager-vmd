import { Edit2, Archive } from 'lucide-react';
import { PriceCell, UpcomingPriceCell, DateCell } from './priceCells';

function unitText({ unitType, unitSize }) {
  if (unitType === 'ml') return `${unitSize ?? '?'} ml`;
  return unitType === 'gram' ? `${unitSize ?? '?'} g` : 'piece';
}

function ContainerCell({ p }) {
  return (
    <td className="px-6 py-4 text-sm text-slate-500 text-center">
      {p.containerType && p.unitsPerContainer
        ? <span className="inline-flex items-center gap-1"><span className="font-semibold text-slate-700">{p.unitsPerContainer}</span><span className="text-slate-400">/ {p.containerType}</span></span>
        : <span className="text-slate-300">—</span>}
    </td>
  );
}

function ReceiptToggle({ p, onToggle }) {
  const on = p.showInStockReceipt;
  return (
    <button
      onClick={() => onToggle(p)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}
      title={on ? 'Hide from Stock Receipt' : 'Show in Stock Receipt'}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${on ? 'translate-x-4' : 'translate-x-0.5'}`} />
    </button>
  );
}

export default function ProductTableRow({ p, toggleShowInReceipt, openEdit, confirmArchive }) {
  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="px-6 py-4 text-sm font-semibold text-slate-800">{p.name}</td>
      <td className="px-6 py-4 text-sm text-slate-500 text-center">{p.category || '—'}</td>
      <td className="px-6 py-4 text-sm text-slate-500 text-center">{unitText(p)}</td>
      <ContainerCell p={p} />
      <PriceCell price={p.costPrice} setAt={p.costPrices?.[0]?.createdAt} tone="amber" />
      <DateCell date={p.costPrices?.[0]?.effectiveFrom} padding="px-6" />
      <UpcomingPriceCell price={p.upcomingCostPrice} />
      <DateCell date={p.upcomingCostPriceFrom} />
      <PriceCell price={p.sellingPrice} setAt={p.sellingPrices?.[0]?.createdAt} tone="violet" />
      <UpcomingPriceCell price={p.upcomingSellingPrice} />
      <DateCell date={p.upcomingSellingPriceFrom} />
      <td className="px-6 py-4 text-center">
        <ReceiptToggle p={p} onToggle={toggleShowInReceipt} />
      </td>
      <td className="px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => openEdit(p)} className="text-emerald-600 hover:text-emerald-800 transition-colors" title="Edit">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={() => confirmArchive(p)} className="text-amber-500 hover:text-amber-700 transition-colors" title="Archive">
            <Archive className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
