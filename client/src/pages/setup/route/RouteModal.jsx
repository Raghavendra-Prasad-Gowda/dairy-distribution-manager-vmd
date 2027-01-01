import { Navigation, X } from 'lucide-react';

export default function RouteModal({
  modal,
  editingRoute,
  closeModal,
  handleSubmit,
  formNumber,
  setFormNumber,
  submitting,
}) {
  return (
    modal.isOpen && (
      <div className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto" style={{ animation: 'popIn 0.2s ease' }}>
          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Navigation size={15} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">
                  {editingRoute ? 'Edit Route' : 'Add Route'}
                </p>
                <p className="text-emerald-300 text-[11px]">
                  {editingRoute ? 'Update route number' : 'Add a new delivery route'}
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
                Route Number <span className="text-red-400">*</span>
              </label>
              <input
                autoFocus
                required
                value={formNumber}
                onChange={e => setFormNumber(e.target.value)}
                placeholder="e.g. 220, 512, 127"
                className="ddm-input"
              />
              <p className="mt-1.5 text-[11px] text-slate-400">This number will appear as a column header in the stock receipt.</p>
            </div>
            <div className="dialog-actions flex gap-3 pt-1">
              <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition">Cancel</button>
              <button type="submit" disabled={submitting || !formNumber.trim()} className="ddm-btn-primary flex-1 justify-center">
                {editingRoute ? 'Save Changes' : 'Add Route'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );
}
