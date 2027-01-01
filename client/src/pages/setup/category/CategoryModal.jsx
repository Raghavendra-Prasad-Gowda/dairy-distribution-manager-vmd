import { Layers, X } from 'lucide-react';
import DepositSwitchRow from '../../../components/DepositSwitchRow';

export default function CategoryModal({
  modal,
  editingCat,
  closeModal,
  handleSubmit,
  formName,
  setFormName,
  activeBrand,
  deposit,
  setDeposit,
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
                <Layers size={15} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">
                  {editingCat ? 'Edit Category' : 'Add Category'}
                </p>
                <p className="text-emerald-300 text-[11px]">
                  {editingCat ? 'Update category name' : 'Create a new product category'}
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
                Category Name <span className="text-red-400">*</span>
              </label>
              <input
                autoFocus
                required
                value={formName}
                onChange={e => setFormName(e.target.value)}
                placeholder="e.g. Milk, Curd, Butter"
                className="ddm-input"
              />
            </div>
            {editingCat && activeBrand?.depositEnabled && (
              <DepositSwitchRow checked={deposit} onChange={setDeposit} hint="Changes apply from today; earlier days stay as they are" />
            )}
            <div className="dialog-actions flex gap-3 pt-1">
              <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition">Cancel</button>
              <button type="submit" disabled={submitting || !formName.trim()} className="ddm-btn-primary flex-1 justify-center">
                {editingCat ? 'Save Changes' : 'Add Category'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );
}
