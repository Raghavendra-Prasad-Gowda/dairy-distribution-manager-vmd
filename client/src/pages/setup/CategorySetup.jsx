import { useState } from 'react';
import { Plus, Layers } from 'lucide-react';
import BrandTabs from '../../components/BrandTabs';
import Pagination from '../../components/Pagination';
import ConfirmationModal from '../../components/ConfirmationModal';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import { useNotification } from '../../context/NotificationContext';
import { useApiResource } from '../../hooks/useApiResource';
import { useMutation } from '../../hooks/useMutation';
import api from '../../api/axios';
import CategoryTable from './category/CategoryTable';
import CategoryModal from './category/CategoryModal';
import useCategoryBrands from './category/useCategoryBrands';
import useCategoryForm from './category/useCategoryForm';
import CategorySearch from './category/CategorySearch';

const ITEMS_PER_PAGE = 10;

export default function CategorySetup({ shellActiveBrandId, shellBrands } = {}) {
  const inShell = shellActiveBrandId != null;
  const { notify } = useNotification();
  const [search, setSearch]         = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmation, setConfirmation] = useState({ isOpen: false });

  const { setActive, brands, activeBrandId, brandsLoading } = useCategoryBrands({ inShell, shellBrands, shellActiveBrandId, notify });

  const activeBrand = brands.find(b => b.id === activeBrandId);

  const { data: categories, loading, refetch: fetchCategories } = useApiResource(
    activeBrandId ? `/categories?brandId=${activeBrandId}` : null,
    { initialData: [] }
  );

  const {
    modal,
    editingCat,
    formName,
    setFormName,
    deposit,
    setDeposit,
    savingCategory,
    openAdd,
    openEdit,
    closeModal,
    handleSubmit,
  } = useCategoryForm({ activeBrandId, notify, fetchCategories, activeBrand });

  const { mutate: deleteCategory, loading: deletingCategory } = useMutation(
    (id) => api.delete(`/categories/${id}`),
    { successMessage: 'Category deleted', onSuccess: fetchCategories }
  );

  const submitting = savingCategory || deletingCategory;
  const busyMsg    = savingCategory
    ? (editingCat ? 'Updating category…' : 'Adding category…')
    : deletingCategory ? 'Deleting category…' : '';

  // Reset search + pagination when the active brand changes, and pagination
  // alone when the search term changes. Adjusted during render (rather than
  // in an Effect) since this is just state derived from other state —
  // see https://react.dev/learn/you-might-not-need-an-effect
  const [prevActiveBrandId, setPrevActiveBrandId] = useState(activeBrandId);
  const [prevSearch, setPrevSearch] = useState(search);
  if (activeBrandId && activeBrandId !== prevActiveBrandId) {
    setPrevActiveBrandId(activeBrandId);
    setPrevSearch('');
    setSearch('');
    setCurrentPage(1);
  } else if (search !== prevSearch) {
    setPrevSearch(search);
    setCurrentPage(1);
  }

  const confirmDelete = (cat) => {
    setConfirmation({
      isOpen: true,
      title: 'Delete Category',
      message: `Delete "${cat.name}"? Products using this category will become uncategorised.`,
      action: () => deleteCategory(cat.id),
      isDanger: true,
    });
  };

  const filtered = categories.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  if (currentPage > totalPages) setCurrentPage(totalPages);
  const startIdx   = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginated  = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  return (
    <div className="flex flex-col h-full">

      {/* Loading overlay */}
      <LoadingOverlay open={submitting} message={busyMsg} />

      {/* Header — hidden in shell mode */}
      {!inShell && (
        <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <Layers size={17} className="text-emerald-300 flex-shrink-0" />
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">Category Setup</h1>
              <p className="text-emerald-300 text-xs">Manage product categories per brand</p>
            </div>
          </div>
          <button onClick={openAdd} className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition flex-shrink-0">
            <Plus size={14} /> Add Category
          </button>
        </div>
      )}

    <div className="flex-1 overflow-y-auto">
    <div className="p-5 md:p-8 max-w-2xl mx-auto space-y-5">

      {inShell && (
        <div className="flex justify-end">
          <button onClick={openAdd} className="flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 rounded-lg transition">
            <Plus size={14} /> Add Category
          </button>
        </div>
      )}

      {!inShell && brands.length > 0 && (
        <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={id => setActive(id)} />
      )}

      {/* Search */}
      <CategorySearch search={search} setSearch={setSearch} />

      {/* Pagination info */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        startIndex={startIdx}
        endIndex={Math.min(startIdx + ITEMS_PER_PAGE, filtered.length)}
        total={filtered.length}
        onPageChange={setCurrentPage}
      />

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="table-scroll">
          <CategoryTable
            loading={loading}
            inShell={inShell}
            brandsLoading={brandsLoading}
            paginated={paginated}
            search={search}
            activeBrand={activeBrand}
            startIdx={startIdx}
            openEdit={openEdit}
            confirmDelete={confirmDelete}
          />
        </div>
      </div>

      {/* Add / Edit Modal */}
      <CategoryModal
        modal={modal}
        editingCat={editingCat}
        closeModal={closeModal}
        handleSubmit={handleSubmit}
        formName={formName}
        setFormName={setFormName}
        activeBrand={activeBrand}
        deposit={deposit}
        setDeposit={setDeposit}
        submitting={submitting}
      />

      <ConfirmationModal
        isOpen={confirmation.isOpen}
        onClose={() => setConfirmation({ ...confirmation, isOpen: false })}
        onConfirm={confirmation.action}
        title={confirmation.title}
        message={confirmation.message}
        isDanger={confirmation.isDanger}
        confirmText="Delete"
      />
    </div>
    </div>
    </div>
  );
}
