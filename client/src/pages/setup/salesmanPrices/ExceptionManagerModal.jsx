import { Unlock, X } from 'lucide-react';
import { getIndiaDate } from '../../../utils/dateUtils';
import ActionSelector from './exceptions/ActionSelector';
import DisabledProductPicker from './exceptions/DisabledProductPicker';
import SalespeoplePicker from './exceptions/SalespeoplePicker';
import ExceptionActions from './exceptions/ExceptionActions';

/**
 * Exception Manager (superadmin only) — enables or disables a
 * globally-disabled product for a specific set of salespeople without
 * touching the global flag, optionally setting a price in the same action.
 */
export default function ExceptionManagerModal({
  show,
  globalProducts,
  brands,
  salespeople,
  exceptionForm,
  setExceptionForm,
  exProductSearch,
  setExProductSearch,
  exSpSearch,
  setExSpSearch,
  savingExceptions,
  onClose,
  onSave,
}) {
  if (!show) return null;

  const disabledAll = globalProducts.filter(p => !p.salespersonEnabled);

  const productQ = exProductSearch.toLowerCase();
  const disabled = globalProducts
    .filter(p => !p.salespersonEnabled)
    .filter(p => !productQ || p.productName.toLowerCase().includes(productQ) || (p.category?.toLowerCase().includes(productQ)));

  // Group by brand, preserving brands array order (displayOrder)
  const brandOrder = brands.map(b => b.id);
  const byBrand = {};
  disabled.forEach(p => {
    if (!byBrand[p.brandId]) byBrand[p.brandId] = { brandName: p.brandName, products: [] };
    byBrand[p.brandId].products.push(p);
  });
  const sortedBrandIds = Object.keys(byBrand)
    .map(Number)
    .sort((a, b) => {
      const ai = brandOrder.indexOf(a);
      const bi = brandOrder.indexOf(b);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

  const selectedDisabled = globalProducts.filter(
    p => !p.salespersonEnabled && exceptionForm.selectedProducts.has(p.productId)
  );

  const spQ = exSpSearch.toLowerCase();
  const filteredSp = salespeople.filter(sp =>
    !spQ || sp.name.toLowerCase().includes(spQ) || (sp.route?.toLowerCase().includes(spQ))
  );

  return (
    <div
      className="modal-overlay fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[calc(100dvh-2rem)] overflow-y-auto" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="bg-violet-700 px-5 py-4 flex items-center justify-between rounded-t-2xl sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <Unlock size={18} className="text-violet-200 flex-shrink-0" />
            <div>
              <h3 className="text-base font-bold text-white leading-tight">Exception Manager</h3>
              <p className="text-[11px] text-violet-200 mt-0.5">Enable globally-disabled products for specific salespeople only</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-violet-200 hover:text-white hover:bg-violet-600 rounded-lg transition"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-5 space-y-5">

          {/* Action selector */}
          <ActionSelector setExceptionForm={setExceptionForm} exceptionForm={exceptionForm} />

          {/* Globally-disabled product list */}
          <DisabledProductPicker
            exceptionForm={exceptionForm}
            disabledAll={disabledAll}
            setExceptionForm={setExceptionForm}
            exProductSearch={exProductSearch}
            setExProductSearch={setExProductSearch}
            disabled={disabled}
            sortedBrandIds={sortedBrandIds}
            byBrand={byBrand}
            selectedDisabled={selectedDisabled}
          />

          {/* Effective From — shown only when enabling and at least one price is entered */}
          {exceptionForm.action === 'enable' &&
            Object.values(exceptionForm.prices).some(v => v !== '' && v !== undefined) && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Prices From</label>
              <input
                type="date"
                value={exceptionForm.effectiveFrom}
                onChange={e => setExceptionForm(f => ({ ...f, effectiveFrom: e.target.value }))}
                min={getIndiaDate()}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Today = immediate; future date = schedule the price change.
              </p>
            </div>
          )}

          {/* Salespeople */}
          <SalespeoplePicker
            exceptionForm={exceptionForm}
            salespeople={salespeople}
            setExceptionForm={setExceptionForm}
            exSpSearch={exSpSearch}
            setExSpSearch={setExSpSearch}
            filteredSp={filteredSp}
          />

          {/* Footer buttons */}
          <ExceptionActions
            onClose={onClose}
            onSave={onSave}
            savingExceptions={savingExceptions}
            exceptionForm={exceptionForm}
          />

        </div>
      </div>
    </div>
  );
}
