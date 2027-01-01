import { Package, X } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import SalesmenPicker from './bulkAccess/SalesmenPicker';
import ProductsPicker from './bulkAccess/ProductsPicker';

/**
 * Bulk enable/disable products modal — flips the per-salesperson access
 * flag for a chosen set of products across a chosen set of salespeople.
 */
export default function BulkProductAccessModal({
  show,
  salespeople,
  globalProducts,
  activeBrandId,
  bulkProductForm,
  setBulkProductForm,
  bulkProductSearch,
  setBulkProductSearch,
  updatingBulkProducts,
  onClose,
  onSubmit,
}) {
  if (!show) return null;

  const q = bulkProductSearch.toLowerCase();
  // Filter to only show products from the selected brand
  const brandProducts = globalProducts.filter(p => p.brandId === activeBrandId);
  const filteredProducts = (q ? brandProducts.filter(p => p.productName.toLowerCase().includes(q)) : brandProducts)
    .sort((a, b) =>
      (a.categoryDisplayOrder ?? 999) - (b.categoryDisplayOrder ?? 999) ||
      (a.displayOrder ?? 999) - (b.displayOrder ?? 999) ||
      a.productName.localeCompare(b.productName)
    );

  // "Select All" only ever touches the products listed, so nothing hidden gets changed.
  const listedIds = filteredProducts.map(p => p.productId);
  const allListedSelected = listedIds.length > 0 && listedIds.every(id => bulkProductForm.selectedProducts.has(id));

  return (
    <div className="modal-overlay fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
              <Package size={15} className="text-emerald-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Bulk Enable/Disable Products</h3>
              <p className="text-[11px] text-emerald-300">Change product access for several salespeople at once</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={updatingBulkProducts} aria-label="Close dialog" className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Salesmen Selection */}
          <SalesmenPicker
            bulkProductForm={bulkProductForm}
            salespeople={salespeople}
            setBulkProductForm={setBulkProductForm}
          />

          {/* Products Selection */}
          <ProductsPicker
            bulkProductForm={bulkProductForm}
            setBulkProductForm={setBulkProductForm}
            listedIds={listedIds}
            allListedSelected={allListedSelected}
            bulkProductSearch={bulkProductSearch}
            setBulkProductSearch={setBulkProductSearch}
            globalProducts={globalProducts}
            filteredProducts={filteredProducts}
          />
        </div>

        {/* Action Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-600 mb-2">
            Action
          </label>
          <select
            value={bulkProductForm.action}
            onChange={e => setBulkProductForm(f => ({ ...f, action: e.target.value }))}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="enable">Enable for selected salesmen</option>
            <option value="disable">Disable for selected salesmen</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="dialog-actions border-t border-slate-200 pt-4 flex gap-3">
          <button
            onClick={onClose}
            disabled={updatingBulkProducts}
            className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={updatingBulkProducts || bulkProductForm.selectedSalesmen.size === 0 || bulkProductForm.selectedProducts.size === 0}
            className="flex-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {updatingBulkProducts && <TumblerSpinner size={16} />}
            {updatingBulkProducts ? 'Updating...' : 'Confirm'}
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
