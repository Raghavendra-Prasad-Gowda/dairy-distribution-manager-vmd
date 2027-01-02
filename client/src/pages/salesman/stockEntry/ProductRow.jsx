import { unitLabel } from './format';
import LineTotals from './LineTotals';
import { Minus, Plus } from 'lucide-react';

// A locked row keeps its entered quantity readable.
function inputTone(lockedWithQty) {
  return lockedWithQty
    ? 'text-slate-900 disabled:text-slate-900 disabled:bg-emerald-50 disabled:border-emerald-200 disabled:opacity-100'
    : 'text-slate-900 disabled:bg-slate-50 disabled:text-slate-300';
}

export default function ProductRow({
  p,
  handleDecrement,
  isLocked,
  inputsRef,
  setQty,
  handleKeyDown,
  handleIncrement,
  pIdx,
  cat,
  qty,
}) {
  const qtyVal  = qty[p.productId] ?? '';
  const qtyNum  = parseFloat(qtyVal) || 0;
  const price   = p.sellingPrice ?? 0;
  const noPrice = p.sellingPrice === null;
  const isLast  = pIdx === cat.products.length - 1;

  return (
    <div
      className={`px-4 pt-3 pb-3 ${!isLast ? 'border-b border-slate-100' : ''} ${noPrice ? 'bg-amber-50/40' : ''}`}
    >
      {/* Row 1: Product name + amount */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold leading-snug ${noPrice ? 'text-slate-400' : 'text-slate-900'}`}>
            {p.productName}
          </p>
          <p className="text-xs text-slate-600 font-medium mt-0.5">
            {unitLabel(p)}
            {noPrice
              ? <span className="ml-2 text-amber-500 font-semibold">No price set</span>
              : <span className="ml-2">₹{parseFloat(Number(price).toFixed(4))}/unit</span>
            }
          </p>
        </div>
        {qtyNum > 0 && <LineTotals p={p} qty={qtyNum} />}
      </div>

      {/* Row 2: Stepper */}
      <div className="flex items-center gap-2">
        {/* Decrement */}
        <button
          type="button"
          onPointerDown={e => e.preventDefault()}
          onClick={() => handleDecrement(p.productId)}
          disabled={noPrice || qtyNum <= 0 || isLocked}
          className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-25 active:bg-slate-200 active:scale-95 transition select-none"
        >
          <Minus size={16} />
        </button>

        {/* Qty input */}
        <input
          ref={el => { inputsRef.current[p.productId] = el; }}
          type="number"
          inputMode="decimal"
          value={qtyVal}
          onChange={e => !isLocked && setQty(prev => ({ ...prev, [p.productId]: e.target.value }))}
          onKeyDown={e => handleKeyDown(e, p.productId)}
          step="1"
          min="0"
          placeholder="0"
          disabled={noPrice || isLocked}
          className={`flex-1 h-11 text-center font-bold text-lg border-2 rounded-xl focus:outline-none focus:border-emerald-500 tabular-nums border-slate-200 bg-white ${inputTone(isLocked && qtyNum > 0)}`}
        />

        {/* Increment */}
        <button
          type="button"
          onPointerDown={e => e.preventDefault()}
          onClick={() => handleIncrement(p.productId)}
          disabled={noPrice || isLocked}
          className="w-11 h-11 rounded-xl bg-emerald-600 flex items-center justify-center text-white disabled:opacity-25 active:bg-emerald-700 active:scale-95 transition select-none"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
