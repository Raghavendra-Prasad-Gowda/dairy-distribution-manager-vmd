import BrandedLoader from '../../../components/ui/BrandedLoader';
import { Globe } from 'lucide-react';
import BrandTabs from '../../../components/BrandTabs';
import PriceToolbar from './PriceToolbar';
import PriceTable from './PriceTable';
import { formatPrice } from './constants';

export default function PricesPanel({ productSearch, salespeopleAndBrands, priceData, priceEdit, copyPrices, bulkPriceUpdate, bulkProductAccess, clearPrices, exceptionManager, productPaging, priceSaving, isGlobal, isSuperAdmin, saving }) {
  const { search, setSearch } = productSearch;
  const {
    initialLoading,
    selectedSpId,
    brands,
    activeBrandId,
    setActiveBrandId,
  } = salespeopleAndBrands;
  const { fetchProductView } = priceData;
  const { openPriceEdit } = priceEdit;
  const { setShowCopyModal } = copyPrices;
  const { setShowBulkUpdateModal } = bulkPriceUpdate;
  const {
    showEnabledOnly,
    setShowEnabledOnly,
    setBulkProductForm,
    setBulkProductSearch,
    setShowBulkProductModal,
  } = bulkProductAccess;
  const {
    setShowAllSalesmenPrices,
    setShowClearAllConfirm,
    handleClearCustomPrices,
    clearingProductId,
  } = clearPrices;
  const { setShowExceptionModal } = exceptionManager;

  const { handleToggleAllGlobal, allBrandEnabled, allBrandDisabled, handleSave, hasDirty } = priceSaving;
  const colSpan = isGlobal ? 5 : 10;
  return (
    initialLoading ? (
      <BrandedLoader />
    ) : !selectedSpId ? (
      <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
        Select a salesperson or global settings
      </div>
    ) : (
      <div className="p-5 md:p-8 max-w-5xl space-y-5">

        {/* Global mode banner */}
        {isGlobal && (
          <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <Globe size={15} className="text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              Changes here apply to <span className="font-bold">all salespeople by default</span>. Disabled products are hidden from all salespeople, but you can still enable them individually per salesperson as exceptions.
            </p>
          </div>
        )}

        {brands.length > 0 && (
          <BrandTabs
            brands={brands}
            activeBrandId={activeBrandId}
            onChange={id => setActiveBrandId(id)}
          />
        )}

        <PriceToolbar
          isGlobal={isGlobal}
          search={search}
          setSearch={setSearch}
          showEnabledOnly={showEnabledOnly}
          setShowEnabledOnly={setShowEnabledOnly}
          isSuperAdmin={isSuperAdmin}
          onOpenCopyModal={() => setShowCopyModal(true)}
          onOpenBulkUpdateModal={() => setShowBulkUpdateModal(true)}
          onOpenBulkProductModal={() => {
            // Ticks left over from a cancelled visit may belong to another brand.
            setBulkProductForm(f => ({ ...f, selectedProducts: new Set() }));
            setBulkProductSearch('');
            setShowBulkProductModal(true);
          }}
          onOpenExceptionModal={() => setShowExceptionModal(true)}
          onOpenAllSalesmenPrices={() => { fetchProductView(); setShowAllSalesmenPrices(true); }}
          onOpenClearAllConfirm={() => setShowClearAllConfirm(true)}
          onToggleAllGlobal={handleToggleAllGlobal}
          allBrandEnabled={allBrandEnabled}
          allBrandDisabled={allBrandDisabled}
          onSave={handleSave}
          saving={saving}
          hasDirty={hasDirty}
        />

        <PriceTable
          isGlobal={isGlobal}
          priceData={priceData}
          productPaging={productPaging}
          colSpan={colSpan}
          productSearch={productSearch}
          priceSaving={priceSaving}
          openPriceEdit={openPriceEdit}
          handleClearCustomPrices={handleClearCustomPrices}
          clearingProductId={clearingProductId}
          fmt={formatPrice}
        />
      </div>
    )
  );
}
