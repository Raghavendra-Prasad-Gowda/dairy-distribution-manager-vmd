import { IndianRupee, X } from 'lucide-react';
import ProductAdder from './bulkPrices/ProductAdder';
import PriceRows from './bulkPrices/PriceRows';
import EffectiveFrom from './bulkPrices/EffectiveFrom';
import SalesmenPicker from './bulkPrices/SalesmenPicker';
import BulkActions from './bulkPrices/BulkActions';

/**
 * Bulk update prices modal — applies the same selling price to a chosen
 * set of products across a chosen set of salespeople, all effective from
 * one date.
 */
export default function BulkUpdatePricesModal({
  show,
  globalProducts,
  activeBrandId,
  bulkUpdateForm,
  setBulkUpdateForm,
  bulkUpdateProductSearch,
  setBulkUpdateProductSearch,
  bulkUpdateSalesmenSearch,
  setBulkUpdateSalesmenSearch,
  salespeople,
  updatingBulkPrices,
  addProductToUpdate,
  removeProductFromUpdate,
  handleBulkSalesmenToggle,
  onClose,
  onSubmit,
}) {
  if (!show) return null;

  const availableProducts = globalProducts.filter(p => p.brandId === activeBrandId && p.salespersonEnabled)
    .filter(p => !bulkUpdateForm.productPrices.some(pp => String(pp.productId) === String(p.productId)));

  const productSearchQ = bulkUpdateProductSearch.toLowerCase();
  const available = globalProducts
    .filter(p => p.brandId === activeBrandId && p.salespersonEnabled)
    .filter(p => {
      const added = bulkUpdateForm.productPrices.some(pp => String(pp.productId) === String(p.productId));
      return !added && (!productSearchQ || p.productName.toLowerCase().includes(productSearchQ) || (p.category?.toLowerCase().includes(productSearchQ)));
    })
    .sort((a, b) =>
      (a.categoryDisplayOrder ?? 999) - (b.categoryDisplayOrder ?? 999) ||
      (a.displayOrder ?? 999) - (b.displayOrder ?? 999) ||
      a.productName.localeCompare(b.productName)
    );

  const salesmenSearchQ = bulkUpdateSalesmenSearch.toLowerCase();
  const filteredSalesmen = salespeople.filter(sp =>
    !salesmenSearchQ || sp.name.toLowerCase().includes(salesmenSearchQ) || (sp.route?.toLowerCase().includes(salesmenSearchQ))
  );

  const closeModal = () => {
    onClose();
    setBulkUpdateProductSearch('');
    setBulkUpdateSalesmenSearch('');
  };

  return (
    <div className="modal-overlay fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={closeModal}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="bg-emerald-800 px-5 py-4 flex items-center justify-between rounded-t-2xl sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <IndianRupee size={18} className="text-emerald-200 flex-shrink-0" />
            <div>
              <h3 className="text-base font-bold text-white leading-tight">Bulk Update Prices</h3>
              <p className="text-[11px] text-emerald-200 mt-0.5">Apply the same price to multiple salespeople</p>
            </div>
          </div>
          <button onClick={closeModal} className="p-1.5 text-emerald-200 hover:text-white hover:bg-emerald-600 rounded-lg transition">
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-5 space-y-5">
          {/* Product Selection and Addition */}
          <ProductAdder
            availableProducts={availableProducts}
            addProductToUpdate={addProductToUpdate}
            bulkUpdateProductSearch={bulkUpdateProductSearch}
            setBulkUpdateProductSearch={setBulkUpdateProductSearch}
            available={available}
          />

          {/* Products Table */}
          <PriceRows
            bulkUpdateForm={bulkUpdateForm}
            setBulkUpdateForm={setBulkUpdateForm}
            removeProductFromUpdate={removeProductFromUpdate}
          />

          {/* Effective From */}
          <EffectiveFrom bulkUpdateForm={bulkUpdateForm} setBulkUpdateForm={setBulkUpdateForm} />

          {/* Salesmen Selection */}
          <SalesmenPicker
            bulkUpdateForm={bulkUpdateForm}
            salespeople={salespeople}
            setBulkUpdateForm={setBulkUpdateForm}
            bulkUpdateSalesmenSearch={bulkUpdateSalesmenSearch}
            setBulkUpdateSalesmenSearch={setBulkUpdateSalesmenSearch}
            filteredSalesmen={filteredSalesmen}
            handleBulkSalesmenToggle={handleBulkSalesmenToggle}
          />

          {/* Action Buttons */}
          <BulkActions
            onClose={onClose}
            onSubmit={onSubmit}
            updatingBulkPrices={updatingBulkPrices}
            bulkUpdateForm={bulkUpdateForm}
          />
        </div>
      </div>
    </div>
  );
}
