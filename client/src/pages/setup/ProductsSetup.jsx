import React from 'react';
import { Plus, Search, X, Package } from 'lucide-react';
import BrandTabs from '../../components/BrandTabs';
import Pagination from '../../components/Pagination';
import ConfirmationModal from '../../components/ConfirmationModal';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import BrandedLoader from '../../components/ui/BrandedLoader';
import { useNotification } from '../../context/NotificationContext';
import useProductCatalogue from './products/useProductCatalogue';
import useProductList from './products/useProductList';
import useProductActions from './products/useProductActions';
import useProductForm from './products/useProductForm';
import ProductModal from './products/ProductModal';
import ProductsTable from './products/ProductsTable';

export default function ProductsSetup() {
  const { notify } = useNotification();

  const {
    brands,
    activeBrandId,
    setActive,
    brandsLoading,
    loading,
    fetchAll,
    products,
    categories,
    setProducts,
    activeBrand,
  } = useProductCatalogue({ notify });

  const {
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    totalFiltered,
    totalPages,
    pageGroups,
    startIdx,
    endIdx,
  } = useProductList({ activeBrandId, products, categories });


  const {
    modal,
    editingProduct,
    form,
    setForm,
    savingProduct,
    openAdd,
    openEdit,
    closeModal,
    handleSubmit,
    depositApplies,
  } = useProductForm({ activeBrandId, notify, fetchAll, categories, activeBrand });

  const { confirmation, setConfirmation, archiving, toggleShowInReceipt, confirmArchive } = useProductActions({ fetchAll, setProducts });

  const submitting = savingProduct || archiving;
  const busyMsg    = savingProduct
    ? (editingProduct ? 'Updating product…' : 'Adding product…')
    : archiving ? 'Archiving product…' : '';

  return (
    <div className="flex flex-col h-full">

      <LoadingOverlay open={submitting} message={busyMsg} />

      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <Package size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Product Setup</h1>
            <p className="text-emerald-300 text-xs">Manage products per dairy brand</p>
          </div>
        </div>
        <button onClick={openAdd} className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition flex-shrink-0">
          <Plus size={14} /> Add Product
        </button>
      </div>

    <div className="flex-1 overflow-y-auto">
    <div className="p-5 md:p-8 max-w-5xl mx-auto space-y-5">

      {brands.length > 0 && (
        <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={id => setActive(id)} />
      )}

      {/* Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or category…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-9 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <Pagination
        currentPage={currentPage} totalPages={totalPages}
        startIndex={startIdx} endIndex={endIdx} total={totalFiltered}
        onPageChange={setCurrentPage}
      />

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Outside the wide table, so the loader is centred on screen rather than off to the right. */}
        {(brandsLoading || loading) ? <BrandedLoader size="sm" hideBrand inlinePadY="py-12" /> : (
        <div className="table-scroll table-pin">
          <ProductsTable
            pageGroups={pageGroups}
            search={search}
            activeBrand={activeBrand}
            toggleShowInReceipt={toggleShowInReceipt}
            openEdit={openEdit}
            confirmArchive={confirmArchive}
          />
        </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <ProductModal
        modal={modal}
        editingProduct={editingProduct}
        closeModal={closeModal}
        handleSubmit={handleSubmit}
        form={form}
        setForm={setForm}
        categories={categories}
        depositApplies={depositApplies}
        submitting={submitting}
      />

      <ConfirmationModal
        isOpen={confirmation.isOpen}
        onClose={() => setConfirmation({ ...confirmation, isOpen: false })}
        onConfirm={confirmation.action}
        title={confirmation.title}
        message={confirmation.message}
        isDanger={confirmation.isDanger}
        confirmText="Archive"
      />
    </div>
    </div>
    </div>
  );
}
