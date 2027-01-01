import { useState, useEffect } from 'react';
import { IndianRupee } from 'lucide-react';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import useSalespersonSearch from './salesmanPrices/useSalespersonSearch';
import useProductSearch from './salesmanPrices/useProductSearch';
import SalespersonSidebar from './salesmanPrices/SalespersonSidebar';
import useExceptionManager from './salesmanPrices/useExceptionManager';
import useBulkPriceUpdate from './salesmanPrices/useBulkPriceUpdate';
import useCopyPrices from './salesmanPrices/useCopyPrices';
import usePriceEdit from './salesmanPrices/usePriceEdit';
import useClearPrices from './salesmanPrices/useClearPrices';
import { GLOBAL_ID } from './salesmanPrices/constants';
import useBulkProductAccess from './salesmanPrices/useBulkProductAccess';
import usePriceData from './salesmanPrices/usePriceData';
import useProductPaging from './salesmanPrices/useProductPaging';
import usePriceSaving from './salesmanPrices/usePriceSaving';
import ProductAccessDialogs from './salesmanPrices/ProductAccessDialogs';
import PriceDialogs from './salesmanPrices/PriceDialogs';
import PricesPanel from './salesmanPrices/PricesPanel';
import useSalespeopleAndBrands from './salesmanPrices/useSalespeopleAndBrands';

export default function SalesmanPricesSetup() {
  const { notify } = useNotification();
  const { user: me } = useAuth();

  const [saving, setSaving]                 = useState(false);

  const salespeopleAndBrands = useSalespeopleAndBrands({ notify });
  const { salespeople, selectedSpId, setSelectedSpId, activeBrandId } = salespeopleAndBrands;
  const isGlobal = selectedSpId === GLOBAL_ID;
  const { search, setSearch, currentPage, setCurrentPage } = useProductSearch(activeBrandId);

  const priceData = usePriceData({ selectedSpId, notify, salespeople, activeBrandId });
  const {
    prices,
    setPrices,
    dirtyToggles,
    setDirtyToggles,
    globalProducts,
    setGlobalProducts,
    dirtyGlobal,
    setDirtyGlobal,
    dirtyGlobalPrices,
    setDirtyGlobalPrices,
    fetchPrices,
    fetchGlobal,
    fetchProductView,
  } = priceData;

  useEffect(() => {
    if (!selectedSpId) return;
    // fetchGlobal/fetchProductView/fetchPrices set loading/data state — a
    // genuine fetch-on-dep-change effect, not state derived from render.
    if (isGlobal) {
      fetchGlobal();
      fetchProductView();
    } else {
      fetchPrices();
    }
  }, [selectedSpId, activeBrandId, isGlobal, fetchGlobal, fetchProductView, fetchPrices]);

  // ── Salesperson selection (sidebar) ─────────────────────────────────────────
  const handleSelectSp = (id) => {
    setSelectedSpId(String(id));
    setSearch('');
    setCurrentPage(1);
    setDirtyToggles({});
    setDirtyGlobal({});
    setDirtyGlobalPrices({});
  };

  const priceEdit = usePriceEdit({ notify, selectedSpId, fetchPrices });

  const copyPrices = useCopyPrices({ notify, selectedSpId, activeBrandId, fetchPrices });

  const bulkPriceUpdate = useBulkPriceUpdate({ globalProducts, notify });

  const bulkProductAccess = useBulkProductAccess({ notify, selectedSpId, fetchPrices, isGlobal, fetchGlobal });
  const { showEnabledOnly } = bulkProductAccess;

  const clearPrices = useClearPrices({ globalProducts, notify, fetchGlobal, activeBrandId, fetchProductView });

  const exceptionManager = useExceptionManager({ notify, fetchGlobal });

  const productPaging = useProductPaging({
    isGlobal,
    globalProducts,
    prices,
    activeBrandId,
    showEnabledOnly,
    dirtyToggles,
    search,
    currentPage,
  });

  const priceSaving = usePriceSaving({
    notify,
    setDirtyToggles,
    setPrices,
    globalProducts,
    dirtyGlobalPrices,
    setDirtyGlobal,
    setGlobalProducts,
    setDirtyGlobalPrices,
    isGlobal,
    dirtyGlobal,
    setSaving,
    fetchGlobal,
    dirtyToggles,
    selectedSpId,
    fetchPrices,
    activeBrandId,
  });

  const { spSearch, setSpSearch, filteredSalespeople } = useSalespersonSearch(salespeople);
  const isSuperAdmin = me?.role === 'superadmin';

  return (
    <div className="flex flex-col h-full">

      <LoadingOverlay open={saving} message="Saving…" />

      {/* Page header */}
      <div className="flex items-center gap-2.5 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <IndianRupee size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Products &amp; Prices</h1>
          <p className="text-emerald-300 text-xs">Enable products and set selling prices per salesperson</p>
        </div>
      </div>

      {/* Two-panel layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        <SalespersonSidebar
          filteredSalespeople={filteredSalespeople}
          spSearch={spSearch}
          setSpSearch={setSpSearch}
          selectedSpId={selectedSpId}
          search={search}
          onSelect={handleSelectSp}
        />

        {/* RIGHT PANEL — Content area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-50">
          <PricesPanel
          salespeopleAndBrands={salespeopleAndBrands}
          priceData={priceData}
          priceEdit={priceEdit}
          copyPrices={copyPrices}
          bulkPriceUpdate={bulkPriceUpdate}
          bulkProductAccess={bulkProductAccess}
          clearPrices={clearPrices}
          exceptionManager={exceptionManager}
          productPaging={productPaging}
          priceSaving={priceSaving}
          isGlobal={isGlobal}
          search={search}
          setSearch={setSearch}
          isSuperAdmin={isSuperAdmin}
          saving={saving}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          />
        </div>
      </div>

      <PriceDialogs
        salespeopleAndBrands={salespeopleAndBrands}
        priceData={priceData}
        priceEdit={priceEdit}
        copyPrices={copyPrices}
        bulkPriceUpdate={bulkPriceUpdate}
        clearPrices={clearPrices}
      />

      <ProductAccessDialogs
        salespeopleAndBrands={salespeopleAndBrands}
        priceData={priceData}
        bulkProductAccess={bulkProductAccess}
        clearPrices={clearPrices}
        exceptionManager={exceptionManager}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  );
}
