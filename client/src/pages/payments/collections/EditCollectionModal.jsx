import { Pencil, X } from 'lucide-react';
import { PAYMENT_MODES } from '../../../utils/constants';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function EditCollectionModal({
  editPayment,
  setEditPayment,
  editForm,
  setEditForm,
  today,
  updateCollection,
  editSaving,
}) {
  return (
    editPayment && (
      <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Pencil size={15} className="text-emerald-300" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Edit Collection</h3>
                <p className="text-[11px] text-emerald-300">Update this payment</p>
              </div>
            </div>
            <button type="button" onClick={() => setEditPayment(null)} aria-label="Close dialog" className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
              <X size={16} />
            </button>
          </div>

          <div className="p-6 space-y-4">
          {/* Amount */}
          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Amount (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={editForm.amount}
              onChange={e => setEditForm(f => ({ ...f, amount: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* Date */}
          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Date</label>
            <input
              type="date"
              aria-label="New payment date"
              value={editForm.paymentDate}
              max={today}
              onChange={e => setEditForm(f => ({ ...f, paymentDate: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* Mode */}
          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Payment Mode</label>
            <select
              value={editForm.paymentMode}
              onChange={e => setEditForm(f => ({ ...f, paymentMode: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {/* Reference */}
          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Reference</label>
            <input
              type="text"
              value={editForm.reference}
              onChange={e => setEditForm(f => ({ ...f, reference: e.target.value }))}
              placeholder="UPI ref / cheque no."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <div className="dialog-actions flex gap-2 pt-1">
            <button
              onClick={() => setEditPayment(null)}
              className="flex-1 px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              onClick={updateCollection}
              disabled={editSaving || !editForm.amount || !editForm.paymentDate || parseFloat(editForm.amount) <= 0}
              className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {editSaving && <TumblerSpinner size={14} />}
              Save
            </button>
          </div>
          </div>
        </div>
      </div>
    )
  );
}
