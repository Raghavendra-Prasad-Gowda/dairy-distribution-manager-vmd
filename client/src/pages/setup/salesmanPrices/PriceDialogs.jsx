import PriceEditModal from './PriceEditModal';
import PriceHistoryModal from './PriceHistoryModal';
import CopyPricesModal from './CopyPricesModal';
import BulkUpdatePricesModal from './BulkUpdatePricesModal';
import AllSalesmenPricesModal from './AllSalesmenPricesModal';
import { formatPrice } from './constants';

export default function PriceDialogs({
  salespeopleAndBrands,
  priceData,
  priceEdit,
  copyPrices,
  bulkPriceUpdate,
  clearPrices,
}) {
  const { salespeople, selectedSpId, activeBrandId, brands } = salespeopleAndBrands;
  const { globalProducts, productView } = priceData;
  const {
    editingPrice,
    priceForm,
    setPriceForm,
    savingPrice,
    closePriceEdit,
    handleSavePrice,
    setShowPriceHistory,
    showPriceHistory,
  } = priceEdit;
  const {
    showCopyModal,
    copyFromSpId,
    setCopyFromSpId,
    copyPricesSearch,
    setCopyPricesSearch,
    copyingPrices,
    setShowCopyModal,
    handleCopyPrices,
  } = copyPrices;
  const {
    showBulkUpdateModal,
    bulkUpdateForm,
    setBulkUpdateForm,
    bulkUpdateProductSearch,
    setBulkUpdateProductSearch,
    bulkUpdateSalesmenSearch,
    setBulkUpdateSalesmenSearch,
    updatingBulkPrices,
    addProductToUpdate,
    removeProductFromUpdate,
    handleBulkSalesmenToggle,
    setShowBulkUpdateModal,
    handleBulkUpdate,
  } = bulkPriceUpdate;
  const { showAllSalesmenPrices, setShowAllSalesmenPrices } = clearPrices;
  return (
    <>
    <PriceEditModal
      editingPrice={editingPrice}
      priceForm={priceForm}
      setPriceForm={setPriceForm}
      savingPrice={savingPrice}
      onClose={closePriceEdit}
      onSubmit={handleSavePrice}
      onShowHistory={() => setShowPriceHistory(true)}
      fmt={formatPrice}
    />

    <PriceHistoryModal
      show={showPriceHistory}
      editingPrice={editingPrice}
      onClose={() => setShowPriceHistory(false)}
    />

    <CopyPricesModal
      show={showCopyModal}
      salespeople={salespeople}
      selectedSpId={selectedSpId}
      activeBrandId={activeBrandId}
      brands={brands}
      copyFromSpId={copyFromSpId}
      setCopyFromSpId={setCopyFromSpId}
      copyPricesSearch={copyPricesSearch}
      setCopyPricesSearch={setCopyPricesSearch}
      copyingPrices={copyingPrices}
      onClose={() => { setShowCopyModal(false); setCopyFromSpId(''); setCopyPricesSearch(''); }}
      onCopy={handleCopyPrices}
    />

    <BulkUpdatePricesModal
      show={showBulkUpdateModal}
      globalProducts={globalProducts}
      activeBrandId={activeBrandId}
      bulkUpdateForm={bulkUpdateForm}
      setBulkUpdateForm={setBulkUpdateForm}
      bulkUpdateProductSearch={bulkUpdateProductSearch}
      setBulkUpdateProductSearch={setBulkUpdateProductSearch}
      bulkUpdateSalesmenSearch={bulkUpdateSalesmenSearch}
      setBulkUpdateSalesmenSearch={setBulkUpdateSalesmenSearch}
      salespeople={salespeople}
      updatingBulkPrices={updatingBulkPrices}
      addProductToUpdate={addProductToUpdate}
      removeProductFromUpdate={removeProductFromUpdate}
      handleBulkSalesmenToggle={handleBulkSalesmenToggle}
      onClose={() => setShowBulkUpdateModal(false)}
      onSubmit={handleBulkUpdate}
    />

    <AllSalesmenPricesModal
      show={showAllSalesmenPrices}
      salespeople={salespeople}
      productView={productView}
      onClose={() => setShowAllSalesmenPrices(false)}
    />
    </>
  );
}
