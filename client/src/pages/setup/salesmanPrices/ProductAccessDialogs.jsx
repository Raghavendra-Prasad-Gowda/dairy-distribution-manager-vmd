import ConfirmationModal from '../../../components/ConfirmationModal';
import ClearAllConfirmModal from './ClearAllConfirmModal';
import BulkProductAccessModal from './BulkProductAccessModal';
import ExceptionManagerModal from './ExceptionManagerModal';

export default function ProductAccessDialogs({
  salespeopleAndBrands,
  priceData,
  bulkProductAccess,
  clearPrices,
  exceptionManager,
  isSuperAdmin,
}) {
  const { activeBrandId, brands, salespeople } = salespeopleAndBrands;
  const { globalProducts } = priceData;
  const {
    showBulkProductModal,
    bulkProductForm,
    setBulkProductForm,
    bulkProductSearch,
    setBulkProductSearch,
    updatingBulkProducts,
    setShowBulkProductModal,
    handleBulkProductUpdate,
  } = bulkProductAccess;
  const {
    clearConfirmProduct,
    setClearConfirmProduct,
    doClearCustomPrices,
    showClearAllConfirm,
    clearingAllPrices,
    setShowClearAllConfirm,
    handleClearAllSalesmanPrices,
  } = clearPrices;
  const {
    showExceptionModal,
    exceptionForm,
    setExceptionForm,
    exProductSearch,
    setExProductSearch,
    exSpSearch,
    setExSpSearch,
    savingExceptions,
    setShowExceptionModal,
    handleSaveExceptions,
  } = exceptionManager;
  return (
    <>
    <ConfirmationModal
      isOpen={!!clearConfirmProduct}
      onClose={() => setClearConfirmProduct(null)}
      onConfirm={doClearCustomPrices}
      title="Clear Custom Prices"
      message={clearConfirmProduct
        ? `Clear all custom prices for "${clearConfirmProduct.productName}"? All salesmen will use the global default of ₹${Number(clearConfirmProduct.salespersonDefaultPrice).toFixed(2)}.`
        : ''}
      confirmText="Clear"
      isDanger
    />

    <ClearAllConfirmModal
      show={showClearAllConfirm}
      activeBrandId={activeBrandId}
      brands={brands}
      globalProducts={globalProducts}
      clearingAllPrices={clearingAllPrices}
      onClose={() => setShowClearAllConfirm(false)}
      onConfirm={handleClearAllSalesmanPrices}
    />

    <BulkProductAccessModal
      show={showBulkProductModal}
      salespeople={salespeople}
      globalProducts={globalProducts}
      activeBrandId={activeBrandId}
      bulkProductForm={bulkProductForm}
      setBulkProductForm={setBulkProductForm}
      bulkProductSearch={bulkProductSearch}
      setBulkProductSearch={setBulkProductSearch}
      updatingBulkProducts={updatingBulkProducts}
      onClose={() => setShowBulkProductModal(false)}
      onSubmit={handleBulkProductUpdate}
    />

    <ExceptionManagerModal
      show={showExceptionModal && isSuperAdmin}
      globalProducts={globalProducts}
      brands={brands}
      salespeople={salespeople}
      exceptionForm={exceptionForm}
      setExceptionForm={setExceptionForm}
      exProductSearch={exProductSearch}
      setExProductSearch={setExProductSearch}
      exSpSearch={exSpSearch}
      setExSpSearch={setExSpSearch}
      savingExceptions={savingExceptions}
      onClose={() => { setShowExceptionModal(false); setExProductSearch(''); setExSpSearch(''); }}
      onSave={handleSaveExceptions}
    />
    </>
  );
}
