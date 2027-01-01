import TogglePill from '../TogglePill';

export default function GlobalRow({
  p,
  priceInvalid,
  isEnabled,
  isDirty,
  fmt,
  priceValue,
  handleGlobalPriceChange,
  handleGlobalToggle,
  handleClearCustomPrices,
  clearingProductId,
}) {
  return (
    <tr
      key={p.productId}
      className={`transition-colors ${
        priceInvalid
          ? 'bg-red-50/40 border-l-4 border-red-500'
          : !isEnabled
          ? 'bg-slate-50/60 opacity-70'
          : isDirty
          ? 'bg-emerald-50/40'
          : 'hover:bg-slate-50'
      }`}
    >
      <td className="px-6 py-3.5 align-middle">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${isEnabled ? 'text-slate-800' : 'text-slate-400'}`}>
            {p.productName}
          </span>
          {priceInvalid && <span className="text-[10px] bg-red-200 text-red-700 px-1.5 py-0.5 rounded font-semibold">No price</span>}
          {isDirty && !priceInvalid && <span className="text-[10px] text-amber-600 font-bold">unsaved</span>}
        </div>
      </td>
      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap tabular-nums">
        <span className="text-xs text-slate-400">{fmt(p.dairyCostPrice)}</span>
      </td>
      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap tabular-nums">
        <span className="text-xs text-slate-400">{fmt(p.dairySellingPrice)}</span>
      </td>
      <td className={`px-4 py-3.5 text-right align-middle ${priceInvalid ? 'bg-red-100/50' : ''}`}>
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={priceValue ?? ''}
            onChange={e => handleGlobalPriceChange(p.productId, e.target.value)}
            placeholder="Required"
            className={`w-full pl-5 pr-2 py-2 text-xs text-right font-semibold tabular-nums border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent ${
              priceInvalid
                ? 'border-red-400 bg-red-50 focus:ring-red-400 text-red-700'
                : 'border-slate-200 focus:ring-emerald-400'
            }`}
            required
          />
        </div>
      </td>
      <td className="px-6 py-3.5 text-center align-middle">
        <div title={priceInvalid ? 'Set default price before enabling' : ''}>
          <TogglePill
            enabled={isEnabled}
            onChange={() => handleGlobalToggle(p.productId, isEnabled)}
          />
        </div>
      </td>
      <td className="px-4 py-3.5 text-center align-middle">
        <button
          onClick={() => handleClearCustomPrices(p.productId)}
          disabled={clearingProductId === p.productId}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition whitespace-nowrap"
          title="Clear all custom prices for this product — all salesmen will use this global default"
        >
          {clearingProductId === p.productId ? 'Clearing…' : 'Clear'}
        </button>
      </td>
    </tr>
  );
}
