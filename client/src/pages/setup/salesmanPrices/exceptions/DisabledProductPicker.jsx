import { Search } from 'lucide-react';
import DisabledProductList from './DisabledProductList';

export default function DisabledProductPicker({
  exceptionForm,
  disabledAll,
  setExceptionForm,
  exProductSearch,
  setExProductSearch,
  disabled,
  sortedBrandIds,
  byBrand,
  selectedDisabled,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Globally Disabled Products ({exceptionForm.selectedProducts.size} selected)
        </label>
        {disabledAll.length > 0 && (
          <button
            type="button"
            onClick={() => setExceptionForm(f => ({
              ...f,
              selectedProducts: f.selectedProducts.size === disabledAll.length
                ? new Set()
                : new Set(disabledAll.map(p => p.productId)),
            }))}
            className="text-xs font-semibold text-violet-600 hover:text-violet-700"
          >
            {exceptionForm.selectedProducts.size === disabledAll.length
              ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>
      <div className="relative mb-2">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search disabled products…"
          value={exProductSearch}
          onChange={e => setExProductSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
        />
      </div>
      <DisabledProductList
        disabled={disabled}
        exProductSearch={exProductSearch}
        sortedBrandIds={sortedBrandIds}
        byBrand={byBrand}
        exceptionForm={exceptionForm}
        setExceptionForm={setExceptionForm}
      />
      {exceptionForm.action === 'enable' && exceptionForm.selectedProducts.size > 0 && (
        <div className="flex items-center justify-between mt-1.5 gap-2">
          <p className="text-[10px] text-slate-400">
            Price is optional — leave blank to use the global default price.
          </p>
          <button
            type="button"
            onClick={() => {
              const newPrices = { ...exceptionForm.prices };
              selectedDisabled.forEach(p => {
                if (p.dairySellingPrice > 0) {
                  newPrices[p.productId] = String(p.dairySellingPrice);
                }
              });
              setExceptionForm(f => ({ ...f, prices: newPrices }));
            }}
            className="flex-shrink-0 text-[10px] font-semibold text-emerald-600 hover:text-emerald-700 underline underline-offset-2 whitespace-nowrap"
          >
            Use dairy MRP for all
          </button>
        </div>
      )}
    </div>
  );
}
