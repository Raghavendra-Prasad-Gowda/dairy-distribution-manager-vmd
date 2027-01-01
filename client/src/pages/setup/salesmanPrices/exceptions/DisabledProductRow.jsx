

export default function DisabledProductRow({
  p,
  checked,
  setExceptionForm,
  showPrice,
  exceptionForm,
}) {
  return (
    <label
      key={p.productId}
      className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-white transition ${checked ? 'bg-violet-50' : ''}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => setExceptionForm(f => {
          const s = new Set(f.selectedProducts);
          if (s.has(p.productId)) s.delete(p.productId); else s.add(p.productId);
          return { ...f, selectedProducts: s };
        })}
        className="w-4 h-4 rounded border-slate-300 text-violet-600 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">{p.productName}</p>
        {/* Dairy cost / MRP reference */}
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-slate-400">
            Cost <span className="font-semibold text-slate-500">₹{Number(p.dairyCostPrice ?? 0).toFixed(2)}</span>
          </span>
          <span className="text-slate-200 text-[10px]">|</span>
          <span className="text-[10px] text-slate-400">
            MRP <span className="font-semibold text-emerald-600">₹{Number(p.dairySellingPrice ?? 0).toFixed(2)}</span>
          </span>
        </div>
      </div>
      {/* Inline price input — only when enabling this product */}
      {showPrice && (
        <div className="relative flex-shrink-0" onClick={e => e.preventDefault()}>
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={exceptionForm.prices[p.productId] ?? ''}
            onChange={e => setExceptionForm(f => ({ ...f, prices: { ...f.prices, [p.productId]: e.target.value } }))}
            onClick={e => e.stopPropagation()}
            placeholder={p.dairySellingPrice > 0 ? String(p.dairySellingPrice) : 'Price'}
            className="w-24 pl-5 pr-2 py-1.5 text-xs text-right font-semibold border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
        </div>
      )}
    </label>
  );
}
