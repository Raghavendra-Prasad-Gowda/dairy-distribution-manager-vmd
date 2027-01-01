import { Package, X } from 'lucide-react';
import ProductForm from './ProductForm';

export default function ProductModal({
  modal,
  editingProduct,
  closeModal,
  handleSubmit,
  form,
  setForm,
  categories,
  depositApplies,
  submitting,
}) {
  return (
    modal.isOpen && (
      <div className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[calc(100dvh-2rem)]" style={{ animation: 'popIn 0.2s ease' }}>

          {/* Modal header */}
          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Package size={15} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </p>
                <p className="text-emerald-300 text-[11px]">
                  {editingProduct ? 'Update product details' : 'Fill in the details below'}
                </p>
              </div>
            </div>
            <button onClick={closeModal} className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
              <X size={15} />
            </button>
          </div>

          {/* Only the fields scroll; the header and the footer buttons stay put. */}
          <ProductForm
            handleSubmit={handleSubmit}
            form={form}
            setForm={setForm}
            categories={categories}
            editingProduct={editingProduct}
            depositApplies={depositApplies}
            closeModal={closeModal}
            submitting={submitting}
          />
        </div>
      </div>
    )
  );
}
