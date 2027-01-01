import { Store, X } from 'lucide-react';

export default function BrandModal({
  modal,
  editingBrand,
  closeModal,
  handleSubmit,
  formName,
  setFormName,
  brands,
  copyFromId,
  setCopyFromId,
  submitting,
}) {
  return (
    modal.isOpen && (
      <div className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto" style={{ animation: 'popIn 0.2s ease' }}>

          {/* Modal header */}
          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Store size={15} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">
                  {editingBrand ? 'Rename Brand' : 'Add Brand'}
                </p>
                <p className="text-emerald-300 text-[11px]">
                  {editingBrand ? 'Update the brand name' : 'Create a new dairy brand'}
                </p>
              </div>
            </div>
            <button onClick={closeModal} className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
              <X size={15} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Brand Name <span className="text-red-400">*</span>
              </label>
              <input
                autoFocus
                required
                value={formName}
                onChange={e => setFormName(e.target.value)}
                placeholder="e.g. Amul, Nandini, Heritage"
                className="ddm-input"
              />
            </div>

            {/* Copy products — only shown in add mode when there are existing brands */}
            {!editingBrand && brands.length > 0 && (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Copy Products From
                </label>
                <select
                  value={copyFromId ?? ''}
                  onChange={e => setCopyFromId(e.target.value ? Number(e.target.value) : null)}
                  className="ddm-input"
                >
                  <option value="">None (start empty)</option>
                  {brands.filter(b => b.isActive !== false).map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
                {copyFromId && (
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    All active products and categories will be copied into the new brand.
                  </p>
                )}
              </div>
            )}

            <div className="dialog-actions flex gap-3 pt-1">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 px-4 py-2.5 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !formName.trim()}
                className="ddm-btn-primary flex-1 justify-center"
              >
                {editingBrand ? 'Save Changes' : 'Add Brand'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );
}
